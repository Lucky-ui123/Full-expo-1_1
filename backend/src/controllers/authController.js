/**
 * authController.js
 * Handles HTTP layer for OTP authentication.
 * Delegates all business logic to authService.
 */

const authService = require('../services/authService');
const AppError    = require('../utils/AppError');

// ─── POST /api/auth/send-otp ─────────────────────────────────────────────────
exports.sendOtp = async (req, res, next) => {
  try {
    const { phone, role } = req.body;

    const result = await authService.sendOtp(phone, role);

    res.status(200).json({
      success: true,
      message: result.message,
    });
  } catch (err) {
    next(new AppError(err.message, 400));
  }
};

// ─── POST /api/auth/verify-otp ───────────────────────────────────────────────
exports.verifyOtp = async (req, res, next) => {
  try {
    const { phone, otp, role } = req.body;

    const result = await authService.verifyOtp(phone, otp, role);

    res.status(200).json({
      success: true,
      token: result.token,
      isNewUser: result.isNewUser,
      user: result.user,
    });
  } catch (err) {
    // Authentication failures should return 401
    const statusCode = err.message.includes('Invalid OTP') || err.message.includes('expired') || err.message.includes('attempts') ? 401 : 400;
    next(new AppError(err.message, statusCode));
  }
};

// ─── GET /api/auth/me ────────────────────────────────────────────────────────
exports.getMe = async (req, res, next) => {
  try {
    res.status(200).json({
      success: true,
      user: req.user,
    });
  } catch (err) {
    next(err);
  }
};

// ─── PUT /api/auth/onboarding ────────────────────────────────────────────────
exports.completeOnboarding = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const data = req.body;

    // Call service to update user profile
    const updatedUser = await authService.completeOnboarding(userId, data);

    res.status(200).json({
      success: true,
      user: updatedUser,
    });
  } catch (err) {
    next(new AppError(err.message, 400));
  }
};

// ─── POST /api/auth/firebase-login ───────────────────────────────────────────
exports.firebaseLogin = async (req, res, next) => {
  try {
    const { phone, firebaseUid, role } = req.body;

    if (!phone) {
      return next(new AppError('Phone number is required from Firebase payload', 400));
    }

    const result = await authService.firebaseLogin(phone, role);

    res.status(200).json({
      success: true,
      token: result.token,
      isNewUser: result.isNewUser,
      user: result.user,
    });
  } catch (err) {
    next(new AppError(err.message, 401));
  }
};
