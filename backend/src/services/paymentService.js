const Razorpay = require('razorpay');
const crypto = require('crypto');
const prisma = require('../utils/prismaClient');

const createOrder = async (jobId, amount) => {
  // Instance configuration relies securely on backend environmental tokens
  const razorpay = new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET,
  });

  // Verify that the job actually exists before allowing payment setup
  const job = await prisma.job.findUnique({ where: { id: jobId } });
  if (!job) throw new Error('Job not found');

  // Amount in Razorpay expects subunits (paise for INR)
  const options = {
    amount: Math.round(amount * 100),
    currency: 'INR',
    receipt: `receipt_job_${jobId}`,
  };

  const order = await razorpay.orders.create(options);

  // Safely UPSERT in case an order was previously abandoned for this specific Job
  const payment = await prisma.payment.upsert({
    where: { jobId },
    update: {
      razorpayOrderId: order.id,
      amount,
      status: 'PENDING'
    },
    create: {
      jobId,
      razorpayOrderId: order.id,
      amount,
      status: 'PENDING'
    }
  });

  return { order, payment };
};

const verifyPayment = async (razorpayOrderId, razorpayPaymentId, razorpaySignature) => {
  const body = razorpayOrderId + "|" + razorpayPaymentId;
  const expectedSignature = crypto
    .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
    .update(body.toString())
    .digest('hex');

  const isAuthentic = expectedSignature === razorpaySignature;
  
  if (!isAuthentic) {
    await prisma.payment.update({
      where: { razorpayOrderId },
      data: { status: 'FAILED' }
    });
    throw new Error('Payment cryptographic verification failed');
  }

  // Verification passed - finalize the completion payload internally
  const payment = await prisma.payment.update({
    where: { razorpayOrderId },
    data: { 
      razorpayPaymentId,
      status: 'COMPLETED'
    }
  });

  return payment;
};

module.exports = { createOrder, verifyPayment };
