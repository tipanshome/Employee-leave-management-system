const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const Joi = require('joi');
const db = require('../config/database');
require('dotenv').config();

// Validation schemas
const registerSchema = Joi.object({
    email: Joi.string().email().required(),
    password: Joi.string().min(6).required(),
    first_name: Joi.string().min(2).max(100).required(),
    last_name: Joi.string().min(2).max(100).required(),
    role: Joi.string().valid('employee', 'manager').default('employee'),
    department: Joi.string().max(100).optional(),
    manager_id: Joi.number().integer().optional()
});

const loginSchema = Joi.object({
    email: Joi.string().email().required(),
    password: Joi.string().required()
});

// Generate JWT token
const generateToken = (user) => {
    return jwt.sign(
        {
            id: user.id,
            email: user.email,
            role: user.role,
            name: `${user.first_name} ${user.last_name}`
        },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRES_IN || '24h' }
    );
};

// Register new user
exports.register = async (req, res) => {
    try {
        // Validate input
        const { error, value } = registerSchema.validate(req.body);
        if (error) {
            return res.status(400).json({
                success: false,
                message: error.details[0].message
            });
        }

        const { email, password, first_name, last_name, role, department, manager_id } = value;

        // Check if user already exists
        const existingUser = await db.query(
            'SELECT id FROM users WHERE email = ?',
            [email]
        );

        if (existingUser.length > 0) {
            return res.status(400).json({
                success: false,
                message: 'Email already registered'
            });
        }

        // Auto-assign manager based on department if not provided
        let assignedManagerId = manager_id;
        if (role === 'employee' && !assignedManagerId && department) {
            const managers = await db.query(
                'SELECT id FROM users WHERE role = "manager" AND department = ? LIMIT 1',
                [department]
            );
            if (managers.length > 0) {
                assignedManagerId = managers[0].id;
            }
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 12);

        // Insert user
        const result = await db.query(
            `INSERT INTO users (email, password, first_name, last_name, role, department, manager_id)
             VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [email, hashedPassword, first_name, last_name, role, department, assignedManagerId || null]
        );

        const userId = result.insertId;

        // Initialize leave balances for employees
        if (role === 'employee') {
            await db.query(
                `INSERT INTO leave_balances (user_id, leave_type_id, total_days, used_days, year)
                 SELECT ?, id, default_days_per_year, 0, YEAR(CURDATE())
                 FROM leave_types WHERE is_active = TRUE`,
                [userId]
            );
        }

        // Get created user
        const [user] = await db.query(
            'SELECT id, email, first_name, last_name, role, department FROM users WHERE id = ?',
            [userId]
        );

        // Generate token
        const token = generateToken(user);

        res.status(201).json({
            success: true,
            message: 'Registration successful',
            data: {
                user: {
                    id: user.id,
                    email: user.email,
                    firstName: user.first_name,
                    lastName: user.last_name,
                    role: user.role,
                    department: user.department
                },
                token
            }
        });

    } catch (error) {
        console.error('Registration error:', error);
        res.status(500).json({
            success: false,
            message: 'Registration failed',
            error: error.message
        });
    }
};

// Login user
exports.login = async (req, res) => {
    try {
        // Validate input
        const { error, value } = loginSchema.validate(req.body);
        if (error) {
            return res.status(400).json({
                success: false,
                message: error.details[0].message
            });
        }

        const { email, password } = value;

        // Find user
        const users = await db.query(
            'SELECT * FROM users WHERE email = ? AND is_active = TRUE',
            [email]
        );

        if (users.length === 0) {
            return res.status(401).json({
                success: false,
                message: 'Invalid email or password'
            });
        }

        const user = users[0];

        // Verify password
        const isPasswordValid = await bcrypt.compare(password, user.password);
        if (!isPasswordValid) {
            return res.status(401).json({
                success: false,
                message: 'Invalid email or password'
            });
        }

        // Generate token
        const token = generateToken(user);

        res.json({
            success: true,
            message: 'Login successful',
            data: {
                user: {
                    id: user.id,
                    email: user.email,
                    firstName: user.first_name,
                    lastName: user.last_name,
                    role: user.role,
                    department: user.department
                },
                token
            }
        });

    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({
            success: false,
            message: 'Login failed',
            error: error.message
        });
    }
};

// Get current user profile
exports.getProfile = async (req, res) => {
    try {
        const [user] = await db.query(
            `SELECT id, email, first_name, last_name, role, department, manager_id, created_at
             FROM users WHERE id = ?`,
            [req.user.id]
        );

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        // Get manager info if exists
        let manager = null;
        if (user.manager_id) {
            const [managerData] = await db.query(
                'SELECT id, first_name, last_name, email FROM users WHERE id = ?',
                [user.manager_id]
            );
            manager = managerData;
        }

        res.json({
            success: true,
            data: {
                id: user.id,
                email: user.email,
                firstName: user.first_name,
                lastName: user.last_name,
                role: user.role,
                department: user.department,
                manager: manager ? {
                    id: manager.id,
                    name: `${manager.first_name} ${manager.last_name}`,
                    email: manager.email
                } : null,
                createdAt: user.created_at
            }
        });

    } catch (error) {
        console.error('Get profile error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to get profile',
            error: error.message
        });
    }
};

// Logout (client-side token removal, optional endpoint)
exports.logout = (req, res) => {
    res.json({
        success: true,
        message: 'Logout successful'
    });
};
