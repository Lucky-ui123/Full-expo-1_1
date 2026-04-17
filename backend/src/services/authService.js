/**
 * authService.js
 * Production-ready OTP authentication service.
 *
 * Security features implemented:
 *  ✅ Random 6-digit OTP (crypto.randomInt)
 *  ✅ OTP expiry (OTP_EXPIRY_MINUTES, default 5 min)
 *  ✅ Max 5 invalid attempts before OTP is locked
 *  ✅ OTP deleted after successful verification
 *  ✅ JWT with 7-day expiry (JWT_EXPIRY, configurable)
 *  ✅ Upsert: creates new user OR finds existing user by phone+role
 */

const jwt = require('jsonwebtoken');
const prisma = require('../utils/prismaClient');
const { generateOTP } = require('../utils/otpGenerator');
const { sendSMS } = require('./smsService');

// ─── Config ──────────────────────────────────────────────────────────────────
const OTP_EXPIRY_MINUTES = parseInt(process.env.OTP_EXPIRY_MINUTES) || 5;
const OTP_MAX_ATTEMPTS   = parseInt(process.env.OTP_MAX_ATTEMPTS)   || 5;
const JWT_EXPIRY         = process.env.JWT_EXPIRY                   || '7d';

// ─── Helpers ─────────────────────────────────────────────────────────────────

/**
 * Sign a JWT token containing userId, phone, and role.
 */
const signToken = (userId, phone, role) => {
  return jwt.sign(
    { id: userId, phone, role },
    process.env.JWT_SECRET,
    { expiresIn: JWT_EXPIRY }
  );
};

/**
 * Validate Indian phone number format (10 digits, starts with 6-9).
 */
const isValidPhone = (phone) => {
  return /^[6-9]\d{9}$/.test(phone);
};

// ─── Send OTP ─────────────────────────────────────────────────────────────────

/**
 * Generate and persist an OTP for the given phone number.
 *
 * @param {string} phone  - 10-digit phone number
 * @param {string} role   - 'WORKER' | 'CUSTOMER'
 * @returns {Promise<{ message: string }>}
 */
const sendOtp = async (phone, role) => {
  // 1. Validate phone
  if (!isValidPhone(phone)) {
    throw new Error('Invalid phone number. Must be a 10-digit Indian mobile number.');
  }

  // 2. Generate OTP + compute expiry
  const otp       = generateOTP();
  const expiresAt = new Date(Date.now() + OTP_EXPIRY_MINUTES * 60 * 1000);

  // 3. Persist OTP (store new record — multiple OTPs can exist; we pick the latest on verify)
  await prisma.oTP.create({
    data: {
      phone,
      otp,
      expiresAt,
      attempts: 0,
    },
  });

  // 4. Send SMS
  const message = `Your verification OTP is: ${otp}. Valid for ${OTP_EXPIRY_MINUTES} minutes. Do not share it with anyone.`;
  await sendSMS(phone, message);

  console.log(`[AUTH] OTP sent to ${phone} (role: ${role}) — expires at ${expiresAt.toISOString()}`);

  return { message: `OTP sent successfully to ${phone}` };
};

// ─── Verify OTP ───────────────────────────────────────────────────────────────

/**
 * Verify OTP and return a JWT + user account.
 *
 * @param {string} phone  - 10-digit phone number
 * @param {string} otp    - 6-digit OTP entered by user
 * @param {string} role   - 'WORKER' | 'CUSTOMER'
 * @returns {Promise<{ token: string, user: object, isNewUser: boolean }>}
 */
const verifyOtp = async (phone, otp, role) => {
  // 1. Validate phone
  if (!isValidPhone(phone)) {
    throw new Error('Invalid phone number format.');
  }

  // 2. Find the most recent OTP record for this phone
  const otpRecord = await prisma.oTP.findFirst({
    where: { phone },
    orderBy: { createdAt: 'desc' },
  });

  if (!otpRecord) {
    throw new Error('No OTP found for this phone number. Please request a new OTP.');
  }

  // 3. Check attempt limit
  if (otpRecord.attempts >= OTP_MAX_ATTEMPTS) {
    // Clean up the locked record
    await prisma.oTP.delete({ where: { id: otpRecord.id } });
    throw new Error(`Maximum OTP attempts exceeded. Please request a new OTP.`);
  }

  // 4. Check OTP match
  if (otpRecord.otp !== String(otp)) {
    // Increment attempts
    await prisma.oTP.update({
      where: { id: otpRecord.id },
      data:  { attempts: { increment: 1 } },
    });
    const remaining = OTP_MAX_ATTEMPTS - (otpRecord.attempts + 1);
    throw new Error(`Invalid OTP. ${remaining} attempt(s) remaining.`);
  }

  // 5. Check expiry
  if (new Date() > new Date(otpRecord.expiresAt)) {
    await prisma.oTP.delete({ where: { id: otpRecord.id } });
    throw new Error('OTP has expired. Please request a new OTP.');
  }

  // 6. OTP is valid — delete it immediately (single-use)
  await prisma.oTP.delete({ where: { id: otpRecord.id } });

  // 7. Upsert user: find by phone OR create with given role
  let user = await prisma.user.findUnique({ where: { phone } });
  let isNewUser = false;

  if (!user) {
    isNewUser = true;
    user = await prisma.user.create({
      data: {
        phone,
        role,   // Set role on first registration
      },
    });
    console.log(`[AUTH] New ${role} registered — phone: ${phone}, id: ${user.id}`);
  } else {
    // 7.1. Check if role switching is needed
    if (role && user.role !== role) {
      user = await prisma.user.update({
        where: { id: user.id },
        data: { role }
      });
      console.log(`[AUTH] User role switched to ${role} — phone: ${phone}, id: ${user.id}`);
    } else {
      console.log(`[AUTH] Existing user logged in — phone: ${phone}, role: ${user.role}, id: ${user.id}`);
    }
  }

  // 8. Sign JWT (always use stored role from DB, not request body)
  const token = signToken(user.id, user.phone, user.role);

  return { token, user, isNewUser };
};

// ─── Complete Onboarding ──────────────────────────────────────────────────────

/**
 * Complete the first-time onboarding flow.
 *
 * @param {string} userId   - ID of the user
 * @param {object} data     - Onboarding data (name, city, skills, profileImage, availability, travelDistance, jobAlertsEnabled)
 * @returns {Promise<object>}
 */
const completeOnboarding = async (userId, data) => {
  const { name, city, skills, profileImage, availability, travelDistance, jobAlertsEnabled } = data;

  const updatedUser = await prisma.user.update({
    where: { id: userId },
    data: {
      name,
      city,
      skills: skills || [],
      profileImage,
      availability: availability || [],
      travelDistance,
      jobAlertsEnabled: jobAlertsEnabled ?? false,
      profileCompleted: true,
      isAvailable: true // Auto-set available after setup so they appear in search
    },
  });

  return updatedUser;
};

/**
 * Firebase Login / Registration
 * Accepts a phone number verified by Firebase, upserts the user, and returns a JWT.
 *
 * @param {string} phone  - Full phone number (e.g. +919876543210)
 * @param {string} role   - 'WORKER' | 'CUSTOMER'
 * @returns {Promise<{ token: string, user: object, isNewUser: boolean }>}
 */
const firebaseLogin = async (phone, role) => {
  // Normalize phone to last 10 digits to match database schema conventions
  const normalizedPhone = phone.replace(/\D/g, '').slice(-10);
  
  if (!isValidPhone(normalizedPhone)) {
    throw new Error('Invalid phone number format retrieved from Firebase.');
  }

  let user = await prisma.user.findUnique({ where: { phone: normalizedPhone } });
  let isNewUser = false;

  if (!user) {
    isNewUser = true;
    user = await prisma.user.create({
      data: {
        phone: normalizedPhone,
        role: role || 'WORKER',
      },
    });
    console.log(`[AUTH] New user registered via Firebase — phone: ${normalizedPhone}, id: ${user.id}`);
  } else {
    // 7.1. Check if role switching is needed
    if (role && user.role !== role) {
      user = await prisma.user.update({
        where: { id: user.id },
        data: { role }
      });
      console.log(`[AUTH] User role switched via Firebase to ${role} — phone: ${normalizedPhone}, id: ${user.id}`);
    } else {
      console.log(`[AUTH] Existing user logged in via Firebase — phone: ${normalizedPhone}, role: ${user.role}, id: ${user.id}`);
    }
  }

  const token = signToken(user.id, user.phone, user.role);

  return { token, user, isNewUser };
};

module.exports = { sendOtp, verifyOtp, completeOnboarding, firebaseLogin };
