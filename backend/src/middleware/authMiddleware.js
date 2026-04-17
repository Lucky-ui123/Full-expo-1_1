/**
 * authMiddleware.js
 * JWT authentication middleware.
 *
 * Works with the unified User model (single table, role field).
 * Attaches req.user for downstream route handlers.
 */

const jwt      = require('jsonwebtoken');
const AppError = require('../utils/AppError');
const prisma   = require('../utils/prismaClient');

/**
 * protect — verify JWT and attach user to request.
 *
 * Usage:
 *   router.get('/profile', protect, profileController.getProfile);
 */
const protect = async (req, res, next) => {
  try {
    // 1. Extract token from Authorization header
    let token;
    if (req.headers.authorization?.startsWith('Bearer ')) {
      token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
      return next(new AppError('Authentication required. Please log in to continue.', 401));
    }

    // 2. Verify token signature and expiry
    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch (jwtErr) {
      if (jwtErr.name === 'TokenExpiredError') {
        return next(new AppError('Your session has expired. Please log in again.', 401));
      }
      return next(new AppError('Invalid token. Please log in again.', 401));
    }

    // 3. Confirm user still exists in DB
    // Both WORKER and CUSTOMER live in the User table
    const currentUser = await prisma.user.findUnique({
      where: { id: decoded.id }
    });

    if (!currentUser) {
      return next(new AppError('Account not found. Please log in again.', 401));
    }

    // 4. Attach user payload to request
    req.user = currentUser;

    // 5. Proactive Role Switching
    // If the mobile app identifies itself (e.g., via X-App-Role),
    // and the user role differs, we update it automatically to avoid 403s.
    const requestedRole = req.headers['x-app-role'];
    if (requestedRole && currentUser.role !== requestedRole && ['CUSTOMER', 'WORKER'].includes(requestedRole)) {
      const updatedUser = await prisma.user.update({
        where: { id: currentUser.id },
        data: { role: requestedRole }
      });
      req.user = updatedUser;
      console.log(`[AUTH-AUTO] Proactively switched user role to ${requestedRole} for id: ${currentUser.id}`);
    }

    next();
  } catch (err) {
    next(err);
  }
};

/**
 * restrictTo — role-based access control guard.
 *
 * Usage:
 *   router.post('/jobs', protect, restrictTo('CUSTOMER'), jobController.createJob);
 *   router.get('/applications', protect, restrictTo('WORKER'), applicationController.list);
 */
const restrictTo = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return next(
        new AppError(
          `Access denied. This action requires one of these roles: ${roles.join(', ')}.`,
          403
        )
      );
    }
    next();
  };
};

module.exports = { protect, restrictTo };
