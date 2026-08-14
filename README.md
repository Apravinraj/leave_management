# Enterprise Leave Management System (ELMS)

A modern, production-ready, full-stack Enterprise Leave Management Application built with **Spring Boot 3 (Java 17)**, **Angular 19**, and **MySQL 8**.

---

## Table of Contents

1. [Architecture & Technology Stack](#architecture--technology-stack)
2. [Prerequisites](#prerequisites)
3. [MySQL Database Setup](#mysql-database-setup)
4. [Environment Variables](#environment-variables)
5. [Backend Setup & Execution](#backend-setup--execution)
6. [Frontend Setup & Execution](#frontend-setup--execution)
7. [Default Credentials & Initial Seed Data](#default-credentials--initial-seed-data)
8. [REST API Documentation](#rest-api-documentation)
9. [Security & Role-Based Access Control (RBAC)](#security--role-based-access-control-rbac)
10. [Key Application Features](#key-application-features)
11. [Testing Instructions](#testing-instructions)
12. [Production Deployment & Security Hardening](#production-deployment--security-hardening)

---

## Architecture & Technology Stack

### System Architecture
The application strictly enforces separation of concerns across a clean multi-tier architecture:

```
+-------------------------------------------------------------+
|               Angular 19 SPA (Port 4200)                    |
| - Space Grotesk & DM Sans Typography                         |
| - Chart.js Visual Analytics Engine                          |
| - Global Error Interceptor & Bearer Auth Interceptor        |
+-------------------------------------------------------------+
                              | REST APIs (JSON / JWT)
                              v
+-------------------------------------------------------------+
|              Spring Boot 3 REST API (Port 8080)             |
| - Spring Security 6 (Stateless JWT Authentication)           |
| - Method-Level Security (@PreAuthorize)                     |
| - Standardized ApiResponse<T> & Global Exception Engine     |
| - Database-Side Visual Analytics & Audit Log Engine          |
+-------------------------------------------------------------+
                              | Spring Data JPA / Hibernate
                              v
+-------------------------------------------------------------+
|                MySQL 8 Database (Port 3306)                 |
| - Transactional Balance Math & FK Integrity Constraints     |
| - Append-Only Immutable Audit Log Records                   |
+-------------------------------------------------------------+
```

### Core Technologies
- **Backend**: Java 17, Spring Boot 3.2+, Spring Security 6, Spring Data JPA, Hibernate, JJWT 0.11.5, Lombok, JUnit 5, Mockito.
- **Frontend**: Angular 19, TypeScript, RxJS, Chart.js 4.5+, Bootstrap 5 icons & utilities, SCSS Design System.
- **Database**: MySQL 8.0+.
- **Authentication**: Stateless JWT with BCrypt password hashing.

---

## Prerequisites

Before setting up the project, ensure your environment has the following installed:
- **Java JDK**: Version 17 or higher (`java -version`)
- **Node.js**: Version 18.x or 20.x (`node -v`)
- **npm**: Version 9.x or higher (`npm -v`)
- **MySQL Server**: Version 8.0 or higher (`mysql --version`)
- **Maven**: (Included via Maven Wrapper `mvnw` / `mvnw.cmd`)

---

## MySQL Database Setup

1. Open your MySQL terminal or client (e.g., MySQL Workbench, DBeaver) and log in as root:
   ```bash
   mysql -u root -p
   ```

2. Execute the following SQL commands to create the database and user:
   ```sql
   CREATE DATABASE IF NOT EXISTS leave_management_db 
     CHARACTER SET utf8mb4 
     COLLATE utf8mb4_unicode_ci;

   CREATE USER IF NOT EXISTS 'leave_user'@'localhost' IDENTIFIED BY 'leave_password';
   GRANT ALL PRIVILEGES ON leave_management_db.* TO 'leave_user'@'localhost';
   FLUSH PRIVILEGES;
   ```

> [!NOTE]
> Spring Boot is configured with `spring.jpa.hibernate.ddl-auto=update` and data initializers that automatically generate tables, constraints, foreign keys, and seed initial departments, leave types, admin accounts, and leave balances on first boot.

---

## Environment Variables

Create or set the following environment variables (or configure them in `backend/src/main/resources/application.properties`):

| Variable | Default Value | Description |
| :--- | :--- | :--- |
| `SPRING_DATASOURCE_URL` | `jdbc:mysql://localhost:3306/leave_management_db?useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC` | Database JDBC URL |
| `SPRING_DATASOURCE_USERNAME` | `leave_user` | MySQL Database Username |
| `SPRING_DATASOURCE_PASSWORD` | `leave_password` | MySQL Database Password |
| `JWT_SECRET` | `404E635266556A586E3272357538782F413F4428472B4B6250645367566B5970` | Base64 Encoded Secret Key for JWT Signatures (Min 256 bits) |
| `JWT_EXPIRATION_MS` | `86400000` | JWT Expiration in Milliseconds (Default: 24 Hours) |
| `PORT` | `8080` | Spring Boot Server HTTP Port |

---

## Backend Setup & Execution

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```

2. Clean and compile the Spring Boot application:
   ```bash
   # On Windows PowerShell / Command Prompt
   .\mvnw.cmd clean compile

   # On Linux / macOS
   ./mvnw clean compile
   ```

3. Run unit tests:
   ```bash
   .\mvnw.cmd test
   ```

4. Launch the Spring Boot application:
   ```bash
   .\mvnw.cmd spring-boot:run
   ```

The REST API server will start on `http://localhost:8080/api`.

---

## Frontend Setup & Execution

1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```

2. Install Node.js dependencies:
   ```bash
   npm install
   ```

3. Start the Angular development server:
   ```bash
   npm start
   ```

4. Open your browser and navigate to `http://localhost:4200`.

---

## Default Credentials & Initial Seed Data

Upon starting the backend for the first time, default accounts and master data are automatically created:

### Default System Administrator
- **Login Route**: `/admin-login`
- **Username**: `admin`
- **Password**: `Admin@123`
- **Role**: `ADMIN`

### Default Manager Account
- **Login Route**: `/login`
- **Username**: `manager1`
- **Password**: `Manager@123`
- **Role**: `MANAGER`

### Default Employee Account
- **Login Route**: `/login`
- **Username**: `emp001`
- **Password**: `Employee@123`
- **Role**: `EMPLOYEE`

---

## REST API Documentation

All REST API responses follow a unified response wrapper:

```json
{
  "success": true,
  "message": "Operation completed successfully",
  "data": { ... },
  "timestamp": "2026-08-14T00:30:00"
}
```

### 1. Authentication APIs (`/api/auth`)
- `POST /api/auth/login`: Authenticate user and return JWT bearer token.
- `GET /api/auth/me`: Get current authenticated user profile.
- `POST /api/auth/users`: Register a new user account (Admin only).

### 2. Employee Leave APIs (`/api/leaves`)
- `GET /api/leaves/types`: Get list of active leave types.
- `GET /api/leaves/balances`: Get current year leave balances for logged-in employee.
- `POST /api/leaves`: Apply for a new leave request.
- `GET /api/leaves/my-requests`: View employee's personal leave request history.
- `PUT /api/leaves/{id}/cancel`: Cancel a pending leave request (Ownership validated).

### 3. Manager Portal APIs (`/api/leaves/manager`)
- `GET /api/leaves/manager/stats`: Get team leave metrics.
- `GET /api/leaves/manager/pending`: Get pending leave requests for assigned team members.
- `GET /api/leaves/manager/history`: Get historical team leave requests.
- `PUT /api/leaves/manager/{id}/approve`: Approve pending team leave request.
- `PUT /api/leaves/manager/{id}/reject`: Reject pending team leave request (Mandatory rejection reason).

### 4. Admin Management Console APIs (`/api/admin`)
- `GET /api/admin/employees`: Get full employee directory with balances.
- `POST /api/admin/employees`: Create employee + user account + initial balances (Atomic `@Transactional`).
- `PUT /api/admin/employees/{id}`: Update employee details, department, manager, and role.
- `PUT /api/admin/employees/{id}/status`: Activate / Deactivate employee account.
- `PUT /api/admin/employees/{id}/leave-balance`: Adjust employee leave balance allocations.
- `GET /api/admin/dashboard/stats`: Optimized DB aggregation for 10 metric cards & 4 Chart.js charts.
- `GET /api/admin/audit-logs`: Query append-only audit event logs.

### 5. In-App Notification APIs (`/api/notifications`)
- `GET /api/notifications`: Get user notifications.
- `GET /api/notifications/unread-count`: Get total unread count.
- `PUT /api/notifications/{id}/read`: Mark notification as read.
- `PUT /api/notifications/read-all`: Mark all notifications as read.

---

## Security & Role-Based Access Control (RBAC)

1. **Stateless JWT Validation**: Every request is validated against custom `JwtAuthenticationFilter`.
2. **Password Security**: Passwords are saved strictly using BCrypt hashing (`PasswordEncoder.encode()`). Plaintext passwords are never stored or logged.
3. **Resource Ownership Guard**: Employees can only view/cancel their own leave requests.
4. **Manager Authorization Guard**: Managers can only review leave requests submitted by employees assigned under their direct supervision (unless overridden by ADMIN).
5. **Data Integrity & Deactivation Policy**: Deactivation (`status = INACTIVE`) is enforced over physical deletion to preserve historical leave records.

---

## Key Application Features

- **Employee Leave Console**: Dynamic duration calculation, leave balance verification, overlap prevention, status tracking, and request cancellation with confirmation dialogs.
- **Manager Approval Portal**: Team metrics dashboard, detail modal viewer, one-click approval, and mandatory rejection reason workflow.
- **Admin Console**: Employee directory, department & leave type master data console, annual allocations, carry-forward policy configuration, and initial credentials summary modal.
- **Visual Analytics Dashboard**: Real-time visual charts built with Chart.js (Doughnut, Bar, Pie, Line) with global filtering by Year, Department, and Leave Category.
- **In-App Notification System**: Navigation bell dropdown with unread counter badge and dedicated notification center.
- **Immutable Audit Logging System**: Append-only security audit log recording login events, leave actions, role updates, and configuration changes.

---

## Testing Instructions

### Backend Automated Test Suite
Run the backend JUnit 5 & Mockito test suite:
```bash
cd backend
.\mvnw.cmd test
```

### Frontend Production Build Test
Verify the Angular production build:
```bash
cd frontend
npx ng build
```

---

## Production Deployment & Security Hardening

1. **Reverse Proxy Configuration (Nginx)**:
   - Deploy Angular production build files (`frontend/dist/frontend/browser`) to Nginx root `/var/www/html`.
   - Proxy `/api/` traffic to backend Spring Boot server on port `8080`.
2. **SSL/TLS Certificates**: Enable HTTPS using Let's Encrypt / Certbot.
3. **Database Security**: Ensure MySQL database is bound to `127.0.0.1` or restricted private VPC subnet.
4. **Environment Secrets**: Override `JWT_SECRET` and `SPRING_DATASOURCE_PASSWORD` using production environment variables or Key Vault secret managers.
