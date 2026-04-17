const express = require('express');
const browseController = require('../controllers/browseController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

// Public endpoints, though we apply protect if we want only logged-in users to browse.
router.use(protect);

router.get('/workers', browseController.getWorkers);
router.get('/hotels', browseController.getHotels);
router.get('/hotels/:id', browseController.getHotelDetails);

module.exports = router;
