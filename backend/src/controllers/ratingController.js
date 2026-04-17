const ratingService = require('../services/ratingService');
const AppError = require('../utils/AppError');

exports.createRating = async (req, res, next) => {
  try {
    const rating = await ratingService.createRating(req.user.id, req.body);
    res.status(201).json({ status: 'success', data: { rating } });
  } catch (err) {
    if (err.code === 'P2002') return next(new AppError('You have already rated this job', 400));
    next(new AppError(err.message, 400));
  }
};
