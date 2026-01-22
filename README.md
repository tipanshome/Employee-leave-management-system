# Employee Leave Management System

A comprehensive Leave Management System built with Node.js, Express, MySQL, and Docker.

## 🚀 Quick Start

### 1. Prerequisites
- Docker Desktop (must be running)

### 2. Start Application
```bash
npm run docker:up
```

This will start:
- **Web App**: [http://localhost:3000](http://localhost:3000)
- **Database**: Port 3307
- **SQL Editor (phpMyAdmin)**: [http://localhost:8080](http://localhost:8080)

### 3. Load Sample Data
Once containers are running (wait 10-15 seconds):

**Windows:**
```bash
npm run seed:win
```

**Linux/Mac:**
```bash
npm run seed:linux
```

## Credentials

### Managers
- **IT Manager**: `it.manager@company.com` / `password123`
- **Sales Manager**: `sales.manager@company.com` / `password123`

### Employees
- **IT Staff**: `jane.smith@company.com` / `password123`
- **Sales Staff**: `peter.lee@company.com` / `password123`

### Database / phpMyAdmin
- **Server**: `mysql`
- **Username**: `root`
- **Password**: `rootpassword`

## Useful Commands

| Action | Command |
|--------|---------|
| Start Everything | `npm run docker:up` |
| View Logs | `npm run docker:logs` |
| Stop Everything | `npm run docker:down` |
| Seed Database (Win) | `npm run seed:win` |
| Seed Database (Linux) | `npm run seed:linux` |
