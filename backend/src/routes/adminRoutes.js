const express = require('express');
const adminController = require('../controllers/adminController');

const router = express.Router();

// Administrative data endpoints
router.get('/stats', adminController.getStats);
router.get('/workers', adminController.getAllWorkers);
router.get('/customers', adminController.getAllCustomers);
router.get('/hotels', adminController.getAllHotels);
router.get('/jobs', adminController.getAllJobs);

// Verification endpoint
router.patch('/users/:id/verify', adminController.verifyUser);

module.exports = router;
