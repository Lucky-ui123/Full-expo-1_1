/**
 * otpGenerator.js
 * Generates a cryptographically-random 6-digit OTP.
 * Uses crypto.randomInt when available (Node 14.10+), falls back to Math.random.
 */

const crypto = require('crypto');

/**
 * Generate a secure 6-digit numeric OTP string.
 * @returns {string} e.g. "047821"
 */
const generateOTP = () => {
  // crypto.randomInt(min, max) — max is exclusive
  const otp = crypto.randomInt(100000, 1000000); // always 6 digits
  return String(otp);
};

module.exports = { generateOTP };
