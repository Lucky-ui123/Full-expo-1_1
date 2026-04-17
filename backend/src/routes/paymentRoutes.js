const express = require('express');
const paymentController = require('../controllers/paymentController');
const { protect, restrictTo } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect); // Only safely authenticated users can process orders
router.post('/create-order', restrictTo('CUSTOMER'), paymentController.createOrder);
router.post('/verify-payment', restrictTo('CUSTOMER'), paymentController.verifyPayment);

module.exports = router;
