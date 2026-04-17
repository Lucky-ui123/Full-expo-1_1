const express = require('express');
const ratingController = require('../controllers/ratingController');
const { protect, restrictTo } = require('../middleware/authMiddleware');
const validate = require('../middleware/validate').validate;
const { z } = require('zod');

const router = express.Router();

const createRatingSchema = z.object({
  body: z.object({
    jobId: z.string().uuid(),
    workerId: z.string().uuid(),
    score: z.number().int().min(1).max(5),
    review: z.string().optional()
  })
});

router.use(protect);
router.post('/', restrictTo('CUSTOMER'), validate(createRatingSchema), ratingController.createRating);

module.exports = router;
