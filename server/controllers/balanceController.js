const db = require('../config/database');

// Get leave balances for current user
exports.getMyBalances = async (req, res) => {
    try {
        const user_id = req.user.id;
        const year = req.query.year || new Date().getFullYear();

        const balances = await db.query(
            `SELECT lb.*, lt.name as leave_type_name, lt.color as leave_type_color, lt.description
             FROM leave_balances lb
             LEFT JOIN leave_types lt ON lb.leave_type_id = lt.id
             WHERE lb.user_id = ? AND lb.year = ?
             ORDER BY lt.name`,
            [user_id, year]
        );

        res.json({
            success: true,
            data: balances.map(b => ({
                id: b.id,
                leaveType: {
                    id: b.leave_type_id,
                    name: b.leave_type_name,
                    color: b.leave_type_color,
                    description: b.description
                },
                totalDays: parseFloat(b.total_days),
                usedDays: parseFloat(b.used_days),
                availableDays: parseFloat(b.available_days),
                year: b.year
            }))
        });

    } catch (error) {
        console.error('Get balances error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to get leave balances',
            error: error.message
        });
    }
};

// Get balance summary for current user
exports.getBalanceSummary = async (req, res) => {
    try {
        const user_id = req.user.id;
        const year = new Date().getFullYear();

        const balances = await db.query(
            `SELECT 
                SUM(total_days) as total_allocated,
                SUM(used_days) as total_used,
                SUM(available_days) as total_available
             FROM leave_balances
             WHERE user_id = ? AND year = ?`,
            [user_id, year]
        );

        const pendingRequests = await db.query(
            `SELECT COUNT(*) as count, COALESCE(SUM(total_days), 0) as days
             FROM leave_requests
             WHERE user_id = ? AND status = 'pending' AND YEAR(start_date) = ?`,
            [user_id, year]
        );

        res.json({
            success: true,
            data: {
                totalAllocated: parseFloat(balances[0].total_allocated || 0),
                totalUsed: parseFloat(balances[0].total_used || 0),
                totalAvailable: parseFloat(balances[0].total_available || 0),
                pendingRequests: pendingRequests[0].count,
                pendingDays: parseFloat(pendingRequests[0].days)
            }
        });

    } catch (error) {
        console.error('Get balance summary error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to get balance summary',
            error: error.message
        });
    }
};

// Get team member balances (for managers)
exports.getTeamBalances = async (req, res) => {
    try {
        const manager_id = req.user.id;
        const year = req.query.year || new Date().getFullYear();

        // Get all employees under this manager
        const employees = await db.query(
            'SELECT id, first_name, last_name, email, department FROM users WHERE manager_id = ? AND is_active = TRUE',
            [manager_id]
        );

        if (employees.length === 0) {
            return res.json({
                success: true,
                data: []
            });
        }

        const employeeIds = employees.map(e => e.id);

        const balances = await db.query(
            `SELECT lb.*, lt.name as leave_type_name, lt.color as leave_type_color,
                    u.first_name, u.last_name, u.email
             FROM leave_balances lb
             LEFT JOIN leave_types lt ON lb.leave_type_id = lt.id
             LEFT JOIN users u ON lb.user_id = u.id
             WHERE lb.user_id IN (?) AND lb.year = ?
             ORDER BY u.last_name, u.first_name, lt.name`,
            [employeeIds, year]
        );

        // Group by employee
        const grouped = {};
        balances.forEach(b => {
            if (!grouped[b.user_id]) {
                grouped[b.user_id] = {
                    employee: {
                        id: b.user_id,
                        name: `${b.first_name} ${b.last_name}`,
                        email: b.email
                    },
                    balances: []
                };
            }
            grouped[b.user_id].balances.push({
                leaveType: {
                    id: b.leave_type_id,
                    name: b.leave_type_name,
                    color: b.leave_type_color
                },
                totalDays: parseFloat(b.total_days),
                usedDays: parseFloat(b.used_days),
                availableDays: parseFloat(b.available_days)
            });
        });

        res.json({
            success: true,
            data: Object.values(grouped)
        });

    } catch (error) {
        console.error('Get team balances error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to get team balances',
            error: error.message
        });
    }
};
