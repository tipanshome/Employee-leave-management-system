const Joi = require('joi');
const db = require('../config/database');

// Validation schema
const approvalSchema = Joi.object({
    status: Joi.string().valid('approved', 'rejected').required(),
    comments: Joi.string().max(500).optional().allow('')
});

// Approve or reject leave request
exports.processLeaveRequest = async (req, res) => {
    try {
        const { id } = req.params;
        const manager_id = req.user.id;

        // Validate input
        const { error, value } = approvalSchema.validate(req.body);
        if (error) {
            return res.status(400).json({
                success: false,
                message: error.details[0].message
            });
        }

        const { status, comments } = value;

        // Get leave request
        const [request] = await db.query(
            `SELECT lr.*, u.manager_id, u.first_name, u.last_name
             FROM leave_requests lr
             JOIN users u ON lr.user_id = u.id
             WHERE lr.id = ?`,
            [id]
        );

        if (!request) {
            return res.status(404).json({
                success: false,
                message: 'Leave request not found'
            });
        }

        // Check if current user is the manager of the employee
        if (request.manager_id !== manager_id) {
            return res.status(403).json({
                success: false,
                message: 'You are not authorized to approve this request'
            });
        }

        // Check if already processed
        if (request.status !== 'pending') {
            return res.status(400).json({
                success: false,
                message: `Request already ${request.status}`
            });
        }

        // Update leave request
        await db.query(
            `UPDATE leave_requests 
             SET status = ?, approved_by = ?, approval_date = NOW(), approval_comments = ?
             WHERE id = ?`,
            [status, manager_id, comments || null, id]
        );

        // Update leave balance if approved
        if (status === 'approved') {
            const year = new Date(request.start_date).getFullYear();

            await db.query(
                `UPDATE leave_balances 
                 SET used_days = used_days + ?
                 WHERE user_id = ? AND leave_type_id = ? AND year = ?`,
                [request.total_days, request.user_id, request.leave_type_id, year]
            );
        }

        // Create notification for employee
        const notificationMessage = status === 'approved'
            ? `Your leave request for ${request.total_days} day(s) has been approved`
            : `Your leave request for ${request.total_days} day(s) has been rejected${comments ? ': ' + comments : ''}`;

        await db.query(
            `INSERT INTO notifications (user_id, title, message, type, reference_type, reference_id)
             VALUES (?, ?, ?, ?, ?, ?)`,
            [
                request.user_id,
                status === 'approved' ? 'Leave Request Approved' : 'Leave Request Rejected',
                notificationMessage,
                status === 'approved' ? 'success' : 'warning',
                'leave_request',
                id
            ]
        );

        res.json({
            success: true,
            message: `Leave request ${status} successfully`,
            data: {
                id: parseInt(id),
                status
            }
        });

    } catch (error) {
        console.error('Process leave request error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to process leave request',
            error: error.message
        });
    }
};

// Get all team leave requests (for managers)
exports.getTeamLeaveRequests = async (req, res) => {
    try {
        const manager_id = req.user.id;
        const { status, year } = req.query;

        // Get all employees under this manager
        const employees = await db.query(
            'SELECT id FROM users WHERE manager_id = ? AND is_active = TRUE',
            [manager_id]
        );

        if (employees.length === 0) {
            return res.json({
                success: true,
                data: []
            });
        }

        const employeeIds = employees.map(e => e.id);

        let query = `
            SELECT lr.*, lt.name as leave_type_name, lt.color as leave_type_color,
                   u.first_name, u.last_name, u.email, u.department
            FROM leave_requests lr
            LEFT JOIN leave_types lt ON lr.leave_type_id = lt.id
            LEFT JOIN users u ON lr.user_id = u.id
            WHERE lr.user_id IN (?)
        `;
        const params = [employeeIds];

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
                approvalComments: req.approval_comments,
                createdAt: req.created_at
            }))
        });

    } catch (error) {
        console.error('Get team requests error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to get team leave requests',
            error: error.message
        });
    }
};
