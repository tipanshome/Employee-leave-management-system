const express = require('express');
const router = express.Router();
const calendarController = require('../controllers/calendarController');
const { authenticateToken } = require('../middleware/auth');

// All routes require authentication
router.use(authenticateToken);

// Calendar routes
router.get('/', calendarController.getCalendar);
router.get('/stats', calendarController.getLeaveStats);

module.exports = router;
