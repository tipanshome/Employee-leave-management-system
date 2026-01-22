# Seed Script for Leave Management System (Windows PowerShell)
# This script loads seed data into the MySQL database

Write-Host "Starting database seeding..." -ForegroundColor Green

# Wait for MySQL to be ready
Write-Host "Waiting for MySQL to be ready..." -ForegroundColor Yellow
Start-Sleep -Seconds 5

# Execute seed SQL file
Write-Host "Loading seed data..." -ForegroundColor Cyan
Get-Content ".\server\config\seed.sql" | docker exec -i leave_management_db mysql -uroot -prootpassword leave_management_system

if ($LASTEXITCODE -eq 0) {
    Write-Host ""
    Write-Host "Seed data loaded successfully!" -ForegroundColor Green
    Write-Host ""
    Write-Host "Database seeded with:" -ForegroundColor Cyan
    Write-Host "   - 17 Users (5 Managers + 12 Employees)"
    Write-Host "   - 9 Leave Types"
    Write-Host "   - Multiple Leave Requests (Approved, Pending, Rejected)"
    Write-Host "   - Sample Notifications"
    Write-Host ""
    Write-Host "Demo Credentials:" -ForegroundColor Yellow
    Write-Host "   Manager (IT):       it.manager@company.com / password123"
    Write-Host "   Manager (Sales):    sales.manager@company.com / password123"
    Write-Host "   Employee (IT):      jane.smith@company.com / password123"
    Write-Host "   Employee (Sales):   peter.lee@company.com / password123"
    Write-Host ""
    Write-Host "Access Points:" -ForegroundColor Magenta
    Write-Host "   Application:        http://localhost:3000"
    Write-Host "   phpMyAdmin:         http://localhost:8080"
    Write-Host ""
}
else {
    Write-Host ""
    Write-Host "Error loading seed data!" -ForegroundColor Red
    exit 1
}
