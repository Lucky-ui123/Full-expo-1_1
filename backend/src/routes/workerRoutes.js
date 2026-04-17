const express = require('express');
const workerController = require('../controllers/workerController');
const { protect } = require('../middleware/authMiddleware');
const { validate } = require('../middleware/validate');
const { z } = require('zod');

const router = express.Router();

const createWorkerSchema = z.object({
  body: z.object({ 
    phone: z.string().min(10), 
    name: z.string().optional(),
    skills: z.array(z.string()).optional()
  })
});
const availabilitySchema = z.object({
  body: z.object({ isAvailable: z.boolean() })
});
const skillsSchema = z.object({
  body: z.object({ skills: z.array(z.string()).min(1) })
});

router.post('/', validate(createWorkerSchema), workerController.createWorker);

router.use(protect);
router.get('/', workerController.getAllWorkers);
router.get('/:id', workerController.getWorker);
router.patch('/:id', workerController.updateWorker);
router.patch('/:id/availability', validate(availabilitySchema), workerController.updateAvailability);
router.patch('/:id/skills', validate(skillsSchema), workerController.updateSkills);

module.exports = router;
