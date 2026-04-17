/**
 * authRoutes.js
 * OTP Authentication routes with:
 *  - Input validation (Zod)
 *  - Rate limiting (5 OTP sends per hour per IP)
 *  - JWT-protected /me endpoint
 */

const express        = require('express');
const authController = require('../controllers/authController');
const { protect }    = require('../middleware/authMiddleware');
const { validate }   = require('../middleware/validate');
const { z }          = require('zod');

const router = express.Router();

// ─── Rate Limiter ─────────────────────────────────────────────────────────────
// We use a simple in-memory store built inline to avoid the external npm package.
// For production at scale, replace with a Redis-backed limiter (e.g. rate-limiter-flexible).
const otpRateLimitMap = new Map(); // phone -> { count, resetAt }

const OTP_RATE_LIMIT      = 5;  // max OTP sends per window
const OTP_RATE_WINDOW_MS  = 60 * 60 * 1000; // 1 hour

/**
 * Rate-limit middleware keyed by phone number (from request body).
 * Note: Applied AFTER body parsing middleware runs.
 */
const otpRateLimiter = (req, res, next) => {
  const phone = req.body?.phone;
  if (!phone) return next(); // let validation catch the missing phone

  const now    = Date.now();
  const record = otpRateLimitMap.get(phone);

  if (!record || now > record.resetAt) {
    // First request or window expired — reset counter
    otpRateLimitMap.set(phone, { count: 1, resetAt: now + OTP_RATE_WINDOW_MS });
    return next();
  }

  if (record.count >= OTP_RATE_LIMIT) {
    const secondsLeft = Math.ceil((record.resetAt - now) / 1000);
    const minutesLeft = Math.ceil(secondsLeft / 60);
    return res.status(429).json({
      success: false,
      message: `Too many OTP requests. Please try again in ${minutesLeft} minute(s).`,
    });
  }

  // Increment count and continue
  record.count += 1;
  otpRateLimitMap.set(phone, record);
  next();
};

// ─── Validation Schemas ───────────────────────────────────────────────────────

const sendOtpSchema = z.object({
  body: z.object({
    phone: z
      .string()
      .regex(/^[6-9]\d{9}$/, 'Phone must be a valid 10-digit Indian mobile number'),
    role: z.enum(['WORKER', 'CUSTOMER'], {
      errorMap: () => ({ message: "Role must be 'WORKER' or 'CUSTOMER'" }),
    }),
  }),
});

const verifyOtpSchema = z.object({
  body: z.object({
    phone: z
      .string()
      .regex(/^[6-9]\d{9}$/, 'Phone must be a valid 10-digit Indian mobile number'),
    otp: z
      .string()
      .length(6, 'OTP must be exactly 6 digits')
      .regex(/^\d{6}$/, 'OTP must contain only digits'),
    role: z.enum(['WORKER', 'CUSTOMER'], {
      errorMap: () => ({ message: "Role must be 'WORKER' or 'CUSTOMER'" }),
    }),
  }),
});

const onboardingSchema = z.object({
  body: z.object({
    name: z.string().min(2, 'Name must be at least 2 characters'),
    city: z.string().min(2, 'City must be provided'),
    skills: z.array(z.string()).optional(),
    idType: z.string().optional(),
    idNumber: z.string().optional(),
    idDocumentUrl: z.string().url().optional().or(z.literal('')),
    selfieUrl: z.string().url().optional().or(z.literal('')),
    availability: z.array(z.string()).optional(),
    travelDistance: z.string().optional(),
    profileImage: z.string().optional(),
    jobAlertsEnabled: z.boolean().optional(),
  }),
});

const firebaseLoginSchema = z.object({
  body: z.object({
    firebaseUid: z.string().min(1, 'Firebase UID is required'),
    phone: z.string().min(10, 'Phone must be at least 10 characters'),
    role: z.enum(['WORKER', 'CUSTOMER']).optional(),
  }),
});

// ─── Routes ───────────────────────────────────────────────────────────────────

/**
 * POST /api/auth/send-otp
 * Rate-limited: 5 requests/hour per phone number.
 */
router.post(
  '/send-otp',
  validate(sendOtpSchema),
  otpRateLimiter,
  authController.sendOtp
);

/**
 * POST /api/auth/verify-otp
 * Max 5 wrong attempts tracked at DB level.
 */
router.post(
  '/verify-otp',
  validate(verifyOtpSchema),
  authController.verifyOtp
);

/**
 * GET /api/auth/me  (protected)
 * Returns the currently authenticated user's profile.
 */
router.get('/me', protect, authController.getMe);

/**
 * PUT /api/auth/onboarding (protected)
 * Complete first-time onboarding for a user.
 */
router.put(
  '/onboarding',
  protect,
  validate(onboardingSchema),
  authController.completeOnboarding
);

/**
 * POST /api/auth/firebase-login
 * Complete login via Firebase phone auth.
 */
router.post(
  '/firebase-login',
  validate(firebaseLoginSchema),
  authController.firebaseLogin
);

module.exports = router;
