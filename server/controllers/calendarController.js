const db = require('../config/database');

// Get calendar data (approved leaves)
exports.getCalendar = async (req, res) => {
    try {
        const { start_date, end_date, user_id } = req.query;

        let query = `
            SELECT lr.*, lt.name as leave_type_name, lt.color as leave_type_color,
                   u.first_name, u.last_name, u.department
            FROM leave_requests lr
            LEFT JOIN leave_types lt ON lr.leave_type_id = lt.id
            LEFT JOIN users u ON lr.user_id = u.id
            WHERE lr.status = 'approved'
        `;
        const params = [];

        // Filter by date range if provided
        if (start_date && end_date) {
            query += ' AND lr.start_date <= ? AND lr.end_date >= ?';
            params.push(end_date, start_date);
        }

        // Filter by specific user if provided (for personal calendar)
        if (user_id) {
            query += ' AND lr.user_id = ?';
            params.push(user_id);
        } else if (req.user.role === 'employee') {
            // Employees can only see their own calendar
            query += ' AND lr.user_id = ?';
            params.push(req.user.id);
        } else {
            // Managers can see their team's calendar
            const employees = await db.query(
                'SELECT id FROM users WHERE manager_id = ? AND is_active = TRUE',
                [req.user.id]
            );

            if (employees.length > 0) {
                const employeeIds = employees.map(e => e.id);
                employeeIds.push(req.user.id); // Include manager's own leaves
                query += ' AND lr.user_id IN (?)';
                params.push(employeeIds);
            } else {
                query += ' AND lr.user_id = ?';
                params.push(req.user.id);
            }
        }

        query += ' ORDER BY lr.start_date ASC';

        const leaves = await db.query(query, params);

        res.json({
            success: true,
            data: leaves.map(leave => ({
                id: leave.id,
                employee: {
                    id: leave.user_id,
                    name: `${leave.first_name} ${leave.last_name}`,
                    department: leave.department
                },
                leaveType: {
                    id: leave.leave_type_id,
                    name: leave.leave_type_name,
                    color: leave.leave_type_color
                },
                startDate: leave.start_date,
                endDate: leave.end_date,
                totalDays: leave.total_days,
                reason: leave.reason
            }))
        });

    } catch (error) {
        console.error('Get calendar error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to get calendar data',
            error: error.message
        });
    }
};

// Get leave statistics for a date range
exports.getLeaveStats = async (req, res) => {
    try {
        const { start_date, end_date } = req.query;
        const year = req.query.year || new Date().getFullYear();

        // Get leave type statistics
        const typeStats = await db.query(
            `SELECT lt.name, lt.color, COUNT(lr.id) as count, SUM(lr.total_days) as total_days
             FROM leave_requests lr
             LEFT JOIN leave_types lt ON lr.leave_type_id = lt.id
             WHERE lr.status = 'approved' AND YEAR(lr.start_date) = ?
             GROUP BY lt.id, lt.name, lt.color
             ORDER BY total_days DESC`,
            [year]
        );

        // Get monthly statistics
        const monthlyStats = await db.query(
            `SELECT MONTH(start_date) as month, COUNT(*) as count, SUM(total_days) as total_days
             FROM leave_requests
             WHERE status = 'approved' AND YEAR(start_date) = ?
             GROUP BY MONTH(start_date)
             ORDER BY MONTH(start_date)`,
            [year]
        );

        res.json({
            success: true,
            data: {
                byType: typeStats,
                byMonth: monthlyStats
            }
        });

    } catch (error) {
        console.error('Get leave stats error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to get leave statistics',
            error: error.message
        });
    }
};
