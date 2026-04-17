const userService = require('../services/userService');
const AppError = require('../utils/AppError');

exports.createUser = async (req, res, next) => {
  try {
    const user = await userService.createUser(req.body);
    res.status(201).json({ status: 'success', data: { user } });
  } catch (err) {
    // If phone exists, Prisma throws P2002 Unique constraint failed
    if (err.code === 'P2002') return next(new AppError('Phone number already exists', 400));
    next(err);
  }
};

exports.getUser = async (req, res, next) => {
  try {
    const user = await userService.getUserById(req.params.id);
    if (!user) return next(new AppError('No user found with that ID', 404));
    
    // Prevent sensitive info leak if needed, returning standard object
    res.status(200).json({ status: 'success', data: { user } });
  } catch (err) {
    next(err);
  }
};

exports.updateUser = async (req, res, next) => {
  try {
    // Only allow updating own profile
    if (req.user.role === 'CUSTOMER' && req.user.id !== req.params.id) {
       return next(new AppError('You only have permission to update your own profile.', 403));
    }
    const user = await userService.updateUserProfile(req.params.id, req.body);
    res.status(200).json({ status: 'success', data: { user } });
  } catch (err) {
    next(err);
  }
};
