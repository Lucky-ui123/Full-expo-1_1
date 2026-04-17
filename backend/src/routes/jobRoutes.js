const express = require('express');
const jobController = require('../controllers/jobController');
const { protect, restrictTo } = require('../middleware/authMiddleware');
const { validate } = require('../middleware/validate');
const { z } = require('zod');

const router = express.Router();

const createJobSchema = z.object({
  body: z.object({
    title: z.string().min(3),
    description: z.string().optional(),
    requiredSkill: z.string(),
    location: z.string(),
    price: z.number().positive(),
    maxWorkers: z.number().int().positive().optional(),
  })
});

// Enforce authentication
router.use(protect);

const modifyWorkerSchema = z.object({
  body: z.object({
    workerId: z.string().uuid('Worker ID must be a correctly formatted UUID')
  })
});

// User specific routes
router.post('/', restrictTo('CUSTOMER'), validate(createJobSchema), jobController.createJob);
router.get('/user', restrictTo('CUSTOMER'), jobController.getUserJobs);
router.patch('/:id/cancel', restrictTo('CUSTOMER'), jobController.cancelJob);
router.get('/:id/applications', restrictTo('CUSTOMER'), jobController.getJobApplications);
router.post('/:id/accept-worker', restrictTo('CUSTOMER'), validate(modifyWorkerSchema), jobController.acceptWorker);
router.post('/:id/reject-worker', restrictTo('CUSTOMER'), validate(modifyWorkerSchema), jobController.rejectWorker);
router.post('/:id/confirm-completion', restrictTo('CUSTOMER'), jobController.confirmCompletion);
// Worker specific routes (Move /open above /:id)
router.get('/open', restrictTo('WORKER'), jobController.getOpenJobs);
router.get('/worker', restrictTo('WORKER'), jobController.getWorkerJobs);
router.get('/applications', restrictTo('WORKER'), jobController.getWorkerApplications);

router.get('/:id', jobController.getJob);

// Other Worker routes
router.post('/:id/apply', restrictTo('WORKER'), jobController.applyToJob);
router.post('/:id/start', restrictTo('WORKER'), jobController.startJob);
router.post('/:id/complete', restrictTo('WORKER'), jobController.completeJob);

module.exports = router;
