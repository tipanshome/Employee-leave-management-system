const db = require('../config/database');

/**
 * Get all active departments
 */
exports.getAllDepartments = async (req, res) => {
    try {
        const departments = await db.query(
            'SELECT id, name FROM departments WHERE is_active = TRUE ORDER BY name ASC'
        );

        res.json({
            success: true,
            data: departments
        });
    } catch (error) {
        console.error('Fetch departments error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch departments',
            error: error.message
        });
    }
};
