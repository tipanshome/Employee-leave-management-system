const Joi = require('joi');
const db = require('../config/database');

// Validation schema
const leaveRequestSchema = Joi.object({
    leave_type_id: Joi.number().integer().required(),
    start_date: Joi.date().iso().required(),
    end_date: Joi.date().iso().min(Joi.ref('start_date')).required(),
    reason: Joi.string().min(10).max(500).required()
});

// Calculate business days between two dates (excluding weekends)
const calculateBusinessDays = (startDate, endDate) => {
    let count = 0;
    const current = new Date(startDate);
    const end = new Date(endDate);

    while (current <= end) {
        const dayOfWeek = current.getDay();
        if (dayOfWeek !== 0 && dayOfWeek !== 6) { // Not Sunday (0) or Saturday (6)
            count++;
        }
        current.setDate(current.getDate() + 1);
    }
    return count;
};

// Submit leave request
exports.submitLeaveRequest = async (req, res) => {
    try {
        // Validate input
        const { error, value } = leaveRequestSchema.validate(req.body);
        if (error) {
            return res.status(400).json({
                success: false,
                message: error.details[0].message
            });
        }

        const { leave_type_id, start_date, end_date, reason } = value;
        const user_id = req.user.id;

        // Check if leave type exists
        const [leaveType] = await db.query(
            'SELECT * FROM leave_types WHERE id = ? AND is_active = TRUE',
            [leave_type_id]
        );

        if (!leaveType) {
            return res.status(404).json({
                success: false,
                message: 'Leave type not found'
            });
        }

        // Calculate total days
        const total_days = calculateBusinessDays(start_date, end_date);

        // Check for overlapping leave requests
        const overlapping = await db.query(
            `SELECT * FROM leave_requests 
             WHERE user_id = ? 
             AND status IN ('pending', 'approved')
             AND (
                 (start_date <= ? AND end_date >= ?) OR
                 (start_date <= ? AND end_date >= ?) OR
                 (start_date >= ? AND end_date <= ?)
             )`,
            [user_id, start_date, start_date, end_date, end_date, start_date, end_date]
        );

        if (overlapping.length > 0) {
            return res.status(400).json({
                success: false,
                message: 'You already have a leave request for overlapping dates'
            });
        }

        // Check leave balance
        const currentYear = new Date(start_date).getFullYear();
        const [balance] = await db.query(
            `SELECT * FROM leave_balances 
             WHERE user_id = ? AND leave_type_id = ? AND year = ?`,
            [user_id, leave_type_id, currentYear]
        );

        if (balance && balance.available_days < total_days) {
            return res.status(400).json({
                success: false,
                message: `Insufficient leave balance. Available: ${balance.available_days} days, Requested: ${total_days} days`
            });
        }

        // Create leave request
        const result = await db.query(
            `INSERT INTO leave_requests (user_id, leave_type_id, start_date, end_date, total_days, reason)
             VALUES (?, ?, ?, ?, ?, ?)`,
            [user_id, leave_type_id, start_date, end_date, total_days, reason]
        );

        // Create notification for manager
        const [user] = await db.query('SELECT manager_id, first_name, last_name FROM users WHERE id = ?', [user_id]);
        if (user.manager_id) {
            await db.query(
                `INSERT INTO notifications (user_id, title, message, type, reference_type, reference_id)
                 VALUES (?, ?, ?, ?, ?, ?)`,
                [
                    user.manager_id,
                    'New Leave Request',
                    `${user.first_name} ${user.last_name} has submitted a leave request for ${total_days} day(s)`,
                    'info',
                    'leave_request',
                    result.insertId
                ]
            );
        }

        res.status(201).json({
            success: true,
            message: 'Leave request submitted successfully',
            data: {
                id: result.insertId,
                total_days
            }
        });

    } catch (error) {
        console.error('Submit leave request error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to submit leave request',
            error: error.message
        });
    }
};

// Get user's leave requests
exports.getMyLeaveRequests = async (req, res) => {
    try {
        const user_id = req.user.id;
        const { status, year } = req.query;

        let query = `
            SELECT lr.*, lt.name as leave_type_name, lt.color as leave_type_color,
                   u.first_name as approved_by_first_name, u.last_name as approved_by_last_name
            FROM leave_requests lr
            LEFT JOIN leave_types lt ON lr.leave_type_id = lt.id
            LEFT JOIN users u ON lr.approved_by = u.id
            WHERE lr.user_id = ?
        `;
        const params = [user_id];

        if (status) {
            query += ' AND lr.status = ?';
            params.push(status);
        }

        if (year) {
            query += ' AND YEAR(lr.start_date) = ?';
            params.push(year);
        }

        query += ' ORDER BY lr.created_at DESC';

        const requests = await db.query(query, params);

        res.json({
            success: true,
            data: requests.map(req => ({
                id: req.id,
                leaveType: {
                    id: req.leave_type_id,
                    name: req.leave_type_name,
                    color: req.leave_type_color
                },
                startDate: req.start_date,
                endDate: req.end_date,
                totalDays: req.total_days,
                reason: req.reason,
                status: req.status,
                approvedBy: req.approved_by ? {
                    id: req.approved_by,
                    name: `${req.approved_by_first_name} ${req.approved_by_last_name}`
                } : null,
                approvalDate: req.approval_date,
                approvalComments: req.approval_comments,
                createdAt: req.created_at
            }))
        });

    } catch (error) {
        console.error('Get leave requests error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to get leave requests',
            error: error.message
        });
    }
};

// Get all pending leave requests (for managers)
exports.getPendingRequests = async (req, res) => {
    try {
        // Get all employees under this manager
        const employees = await db.query(
            'SELECT id FROM users WHERE manager_id = ? AND is_active = TRUE',
            [req.user.id]
        );

        if (employees.length === 0) {
            return res.json({
                success: true,
                data: []
            });
        }

        const employeeIds = employees.map(e => e.id);

        const requests = await db.query(
            `SELECT lr.*, lt.name as leave_type_name, lt.color as leave_type_color,
                    u.first_name, u.last_name, u.email, u.department
             FROM leave_requests lr
             LEFT JOIN leave_types lt ON lr.leave_type_id = lt.id
             LEFT JOIN users u ON lr.user_id = u.id
             WHERE lr.user_id IN (?) AND lr.status = 'pending'
             ORDER BY lr.created_at ASC`,
            [employeeIds]
        );

        res.json({
            success: true,
            data: requests.map(req => ({
                id: req.id,
                employee: {
                    id: req.user_id,
                    name: `${req.first_name} ${req.last_name}`,
                    email: req.email,
                    department: req.department
                },
                leaveType: {
                    id: req.leave_type_id,
                    name: req.leave_type_name,
                    color: req.leave_type_color
                },
                startDate: req.start_date,
                endDate: req.end_date,
                totalDays: req.total_days,
                reason: req.reason,
                status: req.status,
                createdAt: req.created_at
            }))
        });

    } catch (error) {
        console.error('Get pending requests error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to get pending requests',
            error: error.message
        });
    }
};

// Get leave types
exports.getLeaveTypes = async (req, res) => {
    try {
        const leaveTypes = await db.query(
            'SELECT * FROM leave_types WHERE is_active = TRUE ORDER BY name'
        );

        res.json({
            success: true,
            data: leaveTypes
        });

    } catch (error) {
        console.error('Get leave types error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to get leave types',
            error: error.message
        });
    }
};

// Cancel leave request (only pending requests can be cancelled)
exports.cancelLeaveRequest = async (req, res) => {
    try {
        const { id } = req.params;
        const user_id = req.user.id;

        const [request] = await db.query(
            'SELECT * FROM leave_requests WHERE id = ? AND user_id = ?',
            [id, user_id]
        );

        if (!request) {
            return res.status(404).json({
                success: false,
                message: 'Leave request not found'
            });
        }

        if (request.status !== 'pending') {
            return res.status(400).json({
                success: false,
                message: 'Only pending requests can be cancelled'
            });
        }

        await db.query('DELETE FROM leave_requests WHERE id = ?', [id]);

        res.json({
            success: true,
            message: 'Leave request cancelled successfully'
        });

    } catch (error) {
        console.error('Cancel leave request error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to cancel leave request',
            error: error.message
        });
    }
};
