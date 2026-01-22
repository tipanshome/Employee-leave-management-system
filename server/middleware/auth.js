const jwt = require('jsonwebtoken');
require('dotenv').config();

// Verify JWT token middleware
const authenticateToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

    if (!token) {
        return res.status(401).json({
            success: false,
            message: 'Access token required'
        });
    }

    jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
        if (err) {
            return res.status(403).json({
                success: false,
                message: 'Invalid or expired token'
            });
        }
        req.user = user; 
        next();
    });
};

// Check if user is a manager
const requireManager = (req, res, next) => {
    if (req.user.role !== 'manager') {
        return res.status(403).json({
            success: false,
            message: 'Manager access required'
        });
    }
    next();
};

// Check if user is an employee
const requireEmployee = (req, res, next) => {
    if (req.user.role !== 'employee') {
        return res.status(403).json({
            success: false,
            message: 'Employee access required'
        });
    }
    next();
};

// Optional authentication
const optionalAuth = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
        req.user = null;
        return next();
    }

    jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
        req.user = err ? null : user;
        next();
    });
};

module.exports = {
    authenticateToken,
    requireManager,
    requireEmployee,
    optionalAuth
};
