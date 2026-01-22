const express = require('express');
const router = express.Router();
const leaveController = require('../controllers/leaveController');
const { authenticateToken } = require('../middleware/auth');

// All routes require authentication
router.use(authenticateToken);

// Leave request routes
router.post('/', leaveController.submitLeaveRequest);
router.get('/my-requests', leaveController.getMyLeaveRequests);
router.delete('/:id', leaveController.cancelLeaveRequest);

// Leave types
router.get('/types', leaveController.getLeaveTypes);

// Pending requests (for managers)
router.get('/pending', leaveController.getPendingRequests);

module.exports = router;
