-- Seed Data for Leave Management System
-- This file contains comprehensive test data for development and demonstration

USE leave_management_system;

-- Clear existing data (in reverse order of dependencies)
SET FOREIGN_KEY_CHECKS = 0;
TRUNCATE TABLE notifications;
TRUNCATE TABLE leave_requests;
TRUNCATE TABLE leave_balances;
TRUNCATE TABLE users;
TRUNCATE TABLE leave_types;
SET FOREIGN_KEY_CHECKS = 1;

-- ==============================================
-- LEAVE TYPES
-- ==============================================
INSERT INTO leave_types (id, name, description, default_days_per_year, color, is_active) VALUES
(1, 'Vacation', 'Annual vacation leave for rest and recreation', 20, '#3b82f6', TRUE),
(2, 'Sick Leave', 'Medical or health-related leave', 12, '#ef4444', TRUE),
(3, 'Personal Leave', 'Personal matters and emergencies', 5, '#f59e0b', TRUE),
(4, 'Maternity Leave', 'Maternity leave for mothers', 90, '#ec4899', TRUE),
(5, 'Paternity Leave', 'Paternity leave for fathers', 15, '#8b5cf6', TRUE),
(6, 'Bereavement Leave', 'Leave for family bereavement', 5, '#6b7280', TRUE),
(7, 'Unpaid Leave', 'Leave without pay', 0, '#9ca3af', TRUE),
(8, 'Study Leave', 'Educational and training purposes', 10, '#10b981', TRUE),
(9, 'Compensatory Leave', 'Compensation for overtime work', 0, '#06b6d4', TRUE);

-- ==============================================
-- USERS (Password for all: 'password123')
-- Hashed with bcrypt: $2a$12$XkGd1AJ3/0fCHTJ.Q1SZDeJ68A1rIGDw7JXqafe.aTtAg7HZajlyi
-- ==============================================

-- HR/Managers (Department Heads)
INSERT INTO users (id, email, password, first_name, last_name, role, department, manager_id, is_active) VALUES
(1, 'ceo@company.com', '$2a$12$XkGd1AJ3/0fCHTJ.Q1SZDeJ68A1rIGDw7JXqafe.aTtAg7HZajlyi', 'David', 'Anderson', 'manager', 'Executive', NULL, TRUE),
(2, 'hr.manager@company.com', '$2a$12$XkGd1AJ3/0fCHTJ.Q1SZDeJ68A1rIGDw7JXqafe.aTtAg7HZajlyi', 'Sarah', 'Williams', 'manager', 'HR', 1, TRUE),
(3, 'it.manager@company.com', '$2a$12$XkGd1AJ3/0fCHTJ.Q1SZDeJ68A1rIGDw7JXqafe.aTtAg7HZajlyi', 'John', 'Manager', 'manager', 'IT', 1, TRUE),
(4, 'sales.manager@company.com', '$2a$12$XkGd1AJ3/0fCHTJ.Q1SZDeJ68A1rIGDw7JXqafe.aTtAg7HZajlyi', 'Michael', 'Brown', 'manager', 'Sales', 1, TRUE),
(5, 'marketing.manager@company.com', '$2a$12$XkGd1AJ3/0fCHTJ.Q1SZDeJ68A1rIGDw7JXqafe.aTtAg7HZajlyi', 'Emily', 'Davis', 'manager', 'Marketing', 1, TRUE);

-- IT Department Employees
INSERT INTO users (id, email, password, first_name, last_name, role, department, manager_id, is_active) VALUES
(6, 'jane.smith@company.com', '$2a$12$XkGd1AJ3/0fCHTJ.Q1SZDeJ68A1rIGDw7JXqafe.aTtAg7HZajlyi', 'Jane', 'Smith', 'employee', 'IT', 3, TRUE),
(7, 'bob.johnson@company.com', '$2a$12$XkGd1AJ3/0fCHTJ.Q1SZDeJ68A1rIGDw7JXqafe.aTtAg7HZajlyi', 'Bob', 'Johnson', 'employee', 'IT', 3, TRUE),
(8, 'alice.wilson@company.com', '$2a$12$XkGd1AJ3/0fCHTJ.Q1SZDeJ68A1rIGDw7JXqafe.aTtAg7HZajlyi', 'Alice', 'Wilson', 'employee', 'IT', 3, TRUE),
(9, 'charlie.chen@company.com', '$2a$12$XkGd1AJ3/0fCHTJ.Q1SZDeJ68A1rIGDw7JXqafe.aTtAg7HZajlyi', 'Charlie', 'Chen', 'employee', 'IT', 3, TRUE);

-- HR Department Employees
INSERT INTO users (id, email, password, first_name, last_name, role, department, manager_id, is_active) VALUES
(10, 'lisa.garcia@company.com', '$2a$12$XkGd1AJ3/0fCHTJ.Q1SZDeJ68A1rIGDw7JXqafe.aTtAg7HZajlyi', 'Lisa', 'Garcia', 'employee', 'HR', 2, TRUE),
(11, 'tom.martinez@company.com', '$2a$12$XkGd1AJ3/0fCHTJ.Q1SZDeJ68A1rIGDw7JXqafe.aTtAg7HZajlyi', 'Tom', 'Martinez', 'employee', 'HR', 2, TRUE);

-- Sales Department Employees
INSERT INTO users (id, email, password, first_name, last_name, role, department, manager_id, is_active) VALUES
(12, 'peter.lee@company.com', '$2a$12$XkGd1AJ3/0fCHTJ.Q1SZDeJ68A1rIGDw7JXqafe.aTtAg7HZajlyi', 'Peter', 'Lee', 'employee', 'Sales', 4, TRUE),
(13, 'sandra.white@company.com', '$2a$12$XkGd1AJ3/0fCHTJ.Q1SZDeJ68A1rIGDw7JXqafe.aTtAg7HZajlyi', 'Sandra', 'White', 'employee', 'Sales', 4, TRUE),
(14, 'ryan.taylor@company.com', '$2a$12$XkGd1AJ3/0fCHTJ.Q1SZDeJ68A1rIGDw7JXqafe.aTtAg7HZajlyi', 'Ryan', 'Taylor', 'employee', 'Sales', 4, TRUE);

-- Marketing Department Employees
INSERT INTO users (id, email, password, first_name, last_name, role, department, manager_id, is_active) VALUES
(15, 'nina.patel@company.com', '$2a$12$XkGd1AJ3/0fCHTJ.Q1SZDeJ68A1rIGDw7JXqafe.aTtAg7HZajlyi', 'Nina', 'Patel', 'employee', 'Marketing', 5, TRUE),
(16, 'kevin.moore@company.com', '$2a$12$XkGd1AJ3/0fCHTJ.Q1SZDeJ68A1rIGDw7JXqafe.aTtAg7HZajlyi', 'Kevin', 'Moore', 'employee', 'Marketing', 5, TRUE),
(17, 'rachel.jackson@company.com', '$2a$12$XkGd1AJ3/0fCHTJ.Q1SZDeJ68A1rIGDw7JXqafe.aTtAg7HZajlyi', 'Rachel', 'Jackson', 'employee', 'Marketing', 5, TRUE);

-- ==============================================
-- LEAVE BALANCES (Current Year 2026)
-- ==============================================
-- Initialize leave balances for all employees
INSERT INTO leave_balances (user_id, leave_type_id, total_days, used_days, year)
SELECT u.id, lt.id, lt.default_days_per_year, 0, 2026
FROM users u
CROSS JOIN leave_types lt
WHERE u.role = 'employee' AND lt.is_active = TRUE AND lt.default_days_per_year > 0;

-- Add some used days for realism (Jane Smith)
UPDATE leave_balances SET used_days = 3 WHERE user_id = 6 AND leave_type_id = 1 AND year = 2026; -- Vacation
UPDATE leave_balances SET used_days = 2 WHERE user_id = 6 AND leave_type_id = 2 AND year = 2026; -- Sick Leave

-- Add some used days (Bob Johnson)
UPDATE leave_balances SET used_days = 5 WHERE user_id = 7 AND leave_type_id = 1 AND year = 2026; -- Vacation
UPDATE leave_balances SET used_days = 1 WHERE user_id = 7 AND leave_type_id = 3 AND year = 2026; -- Personal

-- Add some used days (Alice Wilson)
UPDATE leave_balances SET used_days = 2 WHERE user_id = 8 AND leave_type_id = 1 AND year = 2026; -- Vacation

-- Add some used days (Peter Lee - Sales)
UPDATE leave_balances SET used_days = 7 WHERE user_id = 12 AND leave_type_id = 1 AND year = 2026; -- Vacation
UPDATE leave_balances SET used_days = 3 WHERE user_id = 12 AND leave_type_id = 2 AND year = 2026; -- Sick Leave

-- ==============================================
-- LEAVE REQUESTS
-- ==============================================
-- Approved Requests (Past)
INSERT INTO leave_requests (user_id, leave_type_id, start_date, end_date, total_days, reason, status, approved_by, approval_date, approval_comments) VALUES
-- Jane Smith - Past approved vacation
(6, 1, '2026-01-10', '2026-01-12', 3, 'Family vacation to the mountains', 'approved', 3, '2026-01-05 10:30:00', 'Approved. Have a great time!'),
-- Jane Smith - Past approved sick leave
(6, 2, '2026-01-20', '2026-01-21', 2, 'Flu and fever, doctor advised rest', 'approved', 3, '2026-01-20 08:15:00', 'Hope you feel better soon'),
-- Bob Johnson - Past approved vacation
(7, 1, '2025-12-24', '2025-12-28', 5, 'Christmas holidays with family', 'approved', 3, '2025-12-10 14:20:00', 'Merry Christmas!'),
-- Bob Johnson - Past approved personal leave
(7, 3, '2026-01-15', '2026-01-15', 1, 'Personal errands and appointments', 'approved', 3, '2026-01-14 11:00:00', 'Approved'),
-- Alice Wilson - Past approved vacation
(8, 1, '2026-01-08', '2026-01-09', 2, 'Short weekend getaway', 'approved', 3, '2026-01-03 09:45:00', 'Enjoy your trip!'),
-- Peter Lee - Past approved vacation
(12, 1, '2025-12-20', '2025-12-24', 5, 'Year-end holiday break', 'approved', 4, '2025-12-05 13:30:00', 'Well deserved break!'),
(12, 1, '2026-01-13', '2026-01-14', 2, 'Long weekend trip', 'approved', 4, '2026-01-08 10:00:00', 'Approved'),
-- Peter Lee - Past approved sick leave
(12, 2, '2026-01-06', '2026-01-08', 3, 'Severe cold and body aches', 'approved', 4, '2026-01-06 07:30:00', 'Get well soon');

-- Pending Requests (Current/Future)
INSERT INTO leave_requests (user_id, leave_type_id, start_date, end_date, total_days, reason, status) VALUES
-- Charlie Chen - Pending vacation
(9, 1, '2026-02-10', '2026-02-14', 5, 'Planning a trip to Goa', 'pending'),
-- Lisa Garcia - Pending sick leave
(10, 2, '2026-02-01', '2026-02-02', 2, 'Medical checkup and tests', 'pending'),
-- Sandra White - Pending vacation
(13, 1, '2026-03-15', '2026-03-21', 7, 'Spring break vacation with kids', 'pending'),
-- Nina Patel - Pending personal leave
(15, 3, '2026-02-05', '2026-02-05', 1, 'Attending family function', 'pending'),
-- Rachel Jackson - Pending study leave
(17, 8, '2026-02-20', '2026-02-24', 5, 'Attending professional certification course', 'pending');

-- Rejected Requests (Past)
INSERT INTO leave_requests (user_id, leave_type_id, start_date, end_date, total_days, reason, status, approved_by, approval_date, approval_comments) VALUES
-- Tom Martinez - Rejected vacation (conflict)
(11, 1, '2026-01-15', '2026-01-19', 5, 'Wanted to extend existing vacation', 'rejected', 2, '2026-01-12 15:30:00', 'Too many HR staff on leave during this period. Please reschedule.'),
-- Kevin Moore - Rejected personal leave (short notice)
(16, 3, '2026-01-18', '2026-01-18', 1, 'Last minute personal work', 'rejected', 5, '2026-01-17 16:45:00', 'Insufficient notice. Please apply at least 2 days in advance.');

-- Future Approved Requests
INSERT INTO leave_requests (user_id, leave_type_id, start_date, end_date, total_days, reason, status, approved_by, approval_date, approval_comments) VALUES
-- Ryan Taylor - Future approved vacation
(14, 1, '2026-03-01', '2026-03-07', 7, 'Family destination wedding', 'approved', 4, '2026-01-20 11:30:00', 'Congratulations! Enjoy the wedding.'),
-- Alice Wilson - Future approved vacation
(8, 1, '2026-02-28', '2026-03-02', 3, 'Long weekend leisure trip', 'approved', 3, '2026-01-21 10:15:00', 'Have a great time!');

-- ==============================================
-- NOTIFICATIONS
-- ==============================================
-- Notifications for managers
INSERT INTO notifications (user_id, title, message, type, is_read, reference_type, reference_id) VALUES
-- IT Manager notifications
(3, 'New Leave Request', 'Charlie Chen has requested vacation leave from Feb 10 to Feb 14, 2026', 'info', FALSE, 'leave_request', 9),
(3, 'Leave Request Approved', 'You approved leave request for Alice Wilson', 'success', TRUE, 'leave_request', 14),
(3, 'Leave Request Approved', 'You approved leave request for Jane Smith', 'success', TRUE, 'leave_request', 1),
-- HR Manager notifications
(2, 'New Leave Request', 'Lisa Garcia has requested sick leave from Feb 01 to Feb 02, 2026', 'info', FALSE, 'leave_request', 10),
(2, 'Leave Request Rejected', 'You rejected leave request for Tom Martinez', 'warning', TRUE, 'leave_request', 15),
-- Sales Manager notifications
(4, 'New Leave Request', 'Sandra White has requested vacation leave from Mar 15 to Mar 21, 2026', 'info', FALSE, 'leave_request', 11),
(4, 'Leave Request Approved', 'You approved leave request for Ryan Taylor', 'success', TRUE, 'leave_request', 16),
-- Marketing Manager notifications
(5, 'New Leave Request', 'Nina Patel has requested personal leave for Feb 05, 2026', 'info', FALSE, 'leave_request', 12),
(5, 'New Leave Request', 'Rachel Jackson has requested study leave from Feb 20 to Feb 24, 2026', 'info', FALSE, 'leave_request', 13);

-- Notifications for employees
INSERT INTO notifications (user_id, title, message, type, is_read, reference_type, reference_id) VALUES
-- Jane Smith notifications
(6, 'Leave Request Approved', 'Your vacation leave request has been approved by John Manager', 'success', TRUE, 'leave_request', 1),
(6, 'Leave Request Approved', 'Your sick leave request has been approved by John Manager', 'success', TRUE, 'leave_request', 2),
(6, 'Leave Balance Updated', 'Your leave balance has been updated for 2026', 'info', TRUE, 'leave_balance', NULL),
-- Bob Johnson notifications
(7, 'Leave Request Approved', 'Your vacation leave request has been approved by John Manager', 'success', TRUE, 'leave_request', 3),
(7, 'Leave Request Approved', 'Your personal leave request has been approved by John Manager', 'success', TRUE, 'leave_request', 4),
-- Charlie Chen notifications
(9, 'Leave Request Submitted', 'Your vacation leave request has been submitted and is pending approval', 'info', FALSE, 'leave_request', 9),
-- Tom Martinez notifications
(11, 'Leave Request Rejected', 'Your vacation leave request has been rejected. Reason: Too many HR staff on leave during this period', 'error', FALSE, 'leave_request', 15),
-- Sandra White notifications
(13, 'Leave Request Submitted', 'Your vacation leave request has been submitted and is pending approval', 'info', FALSE, 'leave_request', 11),
-- Ryan Taylor notifications
(14, 'Leave Request Approved', 'Your vacation leave request has been approved by Michael Brown', 'success', TRUE, 'leave_request', 16),
-- Nina Patel notifications
(15, 'Leave Request Submitted', 'Your personal leave request has been submitted and is pending approval', 'info', FALSE, 'leave_request', 12),
-- Rachel Jackson notifications
(17, 'Leave Request Submitted', 'Your study leave request has been submitted and is pending approval', 'info', FALSE, 'leave_request', 13);

-- ==============================================
-- SUMMARY
-- ==============================================
-- Total Users: 17 (5 Managers + 12 Employees)
-- Departments: Executive, HR, IT, Sales, Marketing
-- Leave Types: 9
-- Leave Requests: 18 (10 Approved, 5 Pending, 2 Rejected, 1 Future Approved)
-- Notifications: 20
-- All passwords: 'password123'
-- ==============================================

SELECT 'Seed data loaded successfully!' as Status;
SELECT COUNT(*) as 'Total Users' FROM users;
SELECT COUNT(*) as 'Total Managers' FROM users WHERE role = 'manager';
SELECT COUNT(*) as 'Total Employees' FROM users WHERE role = 'employee';
SELECT COUNT(*) as 'Total Leave Types' FROM leave_types;
SELECT COUNT(*) as 'Total Leave Requests' FROM leave_requests;
SELECT COUNT(*) as 'Pending Requests' FROM leave_requests WHERE status = 'pending';
SELECT COUNT(*) as 'Total Notifications' FROM notifications;
