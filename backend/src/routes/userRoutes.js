const express = require('express');
const userController = require('../controllers/userController');
const { protect } = require('../middleware/authMiddleware');
const { validate } = require('../middleware/validate');
const { z } = require('zod');

const router = express.Router();

const createUserSchema = z.object({
  body: z.object({ 
    phone: z.string().min(10), 
    name: z.string().optional() 
  })
});
const updateUserSchema = z.object({
  body: z.object({ 
    name: z.string().optional().nullable(), 
    email: z.string().email().or(z.literal('')).optional().nullable(),
    profileCompleted: z.boolean().optional(),
    profileImage: z.string().optional().nullable(),
    venueName: z.string().optional().nullable(),
    venueType: z.string().optional().nullable(),
    city: z.string().optional().nullable(),
    availability: z.array(z.string()).optional(),
    travelDistance: z.string().optional().nullable(),
    skills: z.array(z.string()).optional(),
    pushToken: z.string().optional().nullable() 
  })
});

// Create does not strictly need protection
router.post('/', validate(createUserSchema), userController.createUser);

router.use(protect); // Secure profile management
router.get('/:id', userController.getUser);
router.patch('/:id', validate(updateUserSchema), userController.updateUser);

module.exports = router;
