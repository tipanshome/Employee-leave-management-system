const express = require('express');
const router = express.Router();
const approvalController = require('../controllers/approvalController');
const { authenticateToken, requireManager } = require('../middleware/auth');

// All routes require authentication and manager role
router.use(authenticateToken);
router.use(requireManager);

// Approval routes
router.put('/:id', approvalController.processLeaveRequest);
router.get('/team-requests', approvalController.getTeamLeaveRequests);

module.exports = router;
