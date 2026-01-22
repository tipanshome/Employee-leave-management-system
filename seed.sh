#!/bin/bash

# Seed Script for Leave Management System
# This script loads seed data into the MySQL database

echo "🌱 Starting database seeding..."

# Wait for MySQL to be ready
echo "⏳ Waiting for MySQL to be ready..."
sleep 5

# Execute seed SQL file
echo "📥 Loading seed data..."
docker exec -i leave_management_db mysql -uroot -prootpassword leave_management_system < ./server/config/seed.sql

if [ $? -eq 0 ]; then
    echo "✅ Seed data loaded successfully!"
    echo ""
    echo "📊 Database seeded with:"
    echo "   - 17 Users (5 Managers + 12 Employees)"
    echo "   - 9 Leave Types"
    echo "   - Multiple Leave Requests (Approved, Pending, Rejected)"
    echo "   - Sample Notifications"
    echo ""
    echo "🔐 Demo Credentials:"
    echo "   Manager (IT):       it.manager@company.com / password123"
    echo "   Manager (Sales):    sales.manager@company.com / password123"
    echo "   Employee (IT):      jane.smith@company.com / password123"
    echo "   Employee (Sales):   peter.lee@company.com / password123"
    echo ""
    echo "🌐 Access Points:"
    echo "   Application:        http://localhost:3000"
    echo "   phpMyAdmin:         http://localhost:8080"
else
    echo "❌ Error loading seed data!"
    exit 1
fi
