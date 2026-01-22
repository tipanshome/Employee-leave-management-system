const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const path = require('path');
require('dotenv').config();

const db = require('./config/database');
const authRoutes = require('./routes/auth');
const leaveRoutes = require('./routes/leave');
const approvalRoutes = require('./routes/approval');
const balanceRoutes = require('./routes/balance');
const calendarRoutes = require('./routes/calendar');
const departmentRoutes = require('./routes/department');

const app = express();
const PORT = process.env.PORT || 3000;

// Security middleware
app.use(helmet({
    contentSecurityPolicy: false, 
    crossOriginEmbedderPolicy: false
}));

// CORS configuration
app.use(cors({
    origin: process.env.FRONTEND_URL || '*',
    credentials: true
}));

// Body parsing middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static files from public directory
app.use(express.static(path.join(__dirname, '../public')));

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/leave', leaveRoutes);
app.use('/api/approval', approvalRoutes);
app.use('/api/balance', balanceRoutes);
app.use('/api/calendar', calendarRoutes);
app.use('/api/departments', departmentRoutes);

// Health check endpoint
app.get('/api/health', (req, res) => {
    res.json({
        success: true,
        message: 'Server is running',
        timestamp: new Date().toISOString()
    });
});

// Serve frontend for all other routes (SPA support)
app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, '../public', 'index.html'));
});

// Global error handler
app.use((err, req, res, next) => {
    console.error('Server error:', err);
    res.status(err.status || 500).json({
        success: false,
        message: err.message || 'Internal server error',
        error: process.env.NODE_ENV === 'development' ? err.stack : undefined
    });
});

// Start server
const startServer = async () => {
    try {
        // Test database connection
        const dbConnected = await db.testConnection();

        if (!dbConnected) {
            console.error('Failed to connect to database. Please check your configuration.');
            console.log('\nMake sure to:');
            console.log('1. Create a .env file based on .env.example');
            console.log('2. Set up MySQL database using server/config/db.sql');
            console.log('3. Update database credentials in .env file\n');
            process.exit(1);
        }

        app.listen(PORT, () => {
            console.log('\n' + '='.repeat(50));
            console.log('Employee Leave Management System');
            console.log('='.repeat(50));
            console.log(`✓ Server running on http://localhost:${PORT}`);
            console.log(`✓ API endpoints: http://localhost:${PORT}/api`);
            console.log(`✓ Environment: ${process.env.NODE_ENV || 'development'}`);
            console.log('='.repeat(50) + '\n');
        });

    } catch (error) {
        console.error('Failed to start server:', error);
        process.exit(1);
    }
};

// Handle uncaught exceptions
process.on('uncaughtException', (error) => {
    console.error('Uncaught Exception:', error);
    process.exit(1);
});

process.on('unhandledRejection', (error) => {
    console.error('Unhandled Rejection:', error);
    process.exit(1);
});

startServer();
