const paymentService = require('../services/paymentService');
const AppError = require('../utils/AppError');

exports.createOrder = async (req, res, next) => {
  try {
    const { jobId, amount } = req.body;
    if (!jobId || !amount) {
      return next(new AppError('JobId and amount are required to instantiate an order', 400));
    }

    const result = await paymentService.createOrder(jobId, amount);
    res.status(200).json({ status: 'success', data: result });
  } catch (err) {
    next(new AppError(err.message, 400));
  }
};

exports.verifyPayment = async (req, res, next) => {
  try {
    const { razorpayOrderId, razorpayPaymentId, razorpaySignature } = req.body;
    if (!razorpayOrderId || !razorpayPaymentId || !razorpaySignature) {
       return next(new AppError('Payment signature variables missing from request body', 400));
    }

    const payment = await paymentService.verifyPayment(
       razorpayOrderId, 
       razorpayPaymentId, 
       razorpaySignature
    );
    res.status(200).json({ status: 'success', data: { payment }, message: 'Payment verified successfully.' });
  } catch (err) {
    next(new AppError(err.message, 400));
  }
};
