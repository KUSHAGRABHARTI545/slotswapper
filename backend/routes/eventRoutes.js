const express = require('express');
const { createEvent, getMyEvents, updateEventStatus } = require('../controllers/eventController');
const { protect } = require('../middleware/authMiddleware');
const router = express.Router();

router.route('/').post(protect, createEvent).get(protect, getMyEvents);
router.route('/:id/status').put(protect, updateEventStatus);

module.exports = router;