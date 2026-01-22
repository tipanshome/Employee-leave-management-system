const express = require('express');
const router = express.Router();
const balanceController = require('../controllers/balanceController');
const { authenticateToken, requireManager } = require('../middleware/auth');

// All routes require authentication
router.use(authenticateToken);

// Balance routes
router.get('/my-balances', balanceController.getMyBalances);
router.get('/summary', balanceController.getBalanceSummary);

// Manager routes
router.get('/team-balances', requireManager, balanceController.getTeamBalances);

module.exports = router;
