const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');

const outputPath = path.join(__dirname, 'Employee_Leave_Management_System_Complete_Guide.pdf');
const doc = new PDFDocument({ margin: 50, size: 'A4' });

doc.pipe(fs.createWriteStream(outputPath));

// Helper Colors
const PRIMARY = '#1e3a8a';
const SECONDARY = '#3b82f6';
const ACCENT = '#f97316';
const DARK = '#1e293b';
const LIGHT_BG = '#f8fafc';
const TEXT_MUTED = '#64748b';

// Header Banner
doc.rect(0, 0, 595, 120).fill(PRIMARY);
doc.fillColor('#ffffff').fontSize(24).font('Helvetica-Bold').text('EMPLOYEE LEAVE MANAGEMENT SYSTEM', 50, 35, { align: 'center' });
doc.fontSize(13).font('Helvetica').text('Complete Project Architecture, Setup & Operating Guide', 50, 70, { align: 'center' });
doc.fontSize(9).fillColor('#93c5fd').text('Generated on: ' + new Date().toLocaleDateString(), 50, 92, { align: 'center' });

doc.moveDown(4);

// Section 1: Executive Overview
addSectionHeader('1. Executive System Overview');
addParagraph(
  'The Enterprise Employee Leave Management System is a full-stack, production-ready web application built to automate workforce leave requests, approval workflows, balance tracking, real-time in-app notifications, append-only audit logging, and visual analytics.'
);

addBulletPoint('Frontend', 'Angular 17+ with Standalone Components, Reactive Forms, RxJS, and Vanilla CSS design tokens.');
addBulletPoint('Backend', 'Spring Boot 3+ (Java 17), Spring Security 6 with stateless JWT authentication, and Spring Data JPA.');
addBulletPoint('Database', 'MySQL 8.0+ relational database with indexed constraints and foreign key relationships.');
addBulletPoint('Analytics', 'Chart.js integration providing real-time executive dashboard metrics and trends.');

doc.moveDown();

// Section 2: Core Architecture & Role Features
addSectionHeader('2. Role-Based Portals & Feature Matrix');

addSubHeader('Employee Portal');
addBulletPoint('Dashboard & Balances', 'View real-time leave allocations (Annual, Sick, Casual, Unpaid) with interactive progress bars.');
addBulletPoint('Apply for Leave', 'Automatic business working days calculation (excluding Saturdays and Sundays) and overlap validation.');
addBulletPoint('Leave History & Cancel', 'Track pending, approved, rejected, and cancelled requests with one-click cancellation.');

addSubHeader('Manager Portal');
addBulletPoint('Manager Command Center', 'Overview of total team members, pending review counts, approved leaves, and team members currently on leave.');
addBulletPoint('Pending Approvals Console', 'Review team requests with 1-click Approve or Reject (with mandatory rejection reason).');

addSubHeader('Executive Admin Console');
addBulletPoint('Visual Analytics', 'Visual distribution by status, department, leave category, and 12-month trend charts with fiscal year filtering.');
addBulletPoint('Employee Directory', 'Create, update, activate/deactivate workforce profiles, assign department, role, and manager hierarchy.');
addBulletPoint('Master Data', 'Manage Leave Categories (annual allocation, carry-forward rules) and Department definitions.');
addBulletPoint('Audit Logs', 'Append-only security log auditing Login, Leave Creation, Approval, Rejection, and User Role events.');

doc.moveDown();

// Section 3: Default Logins & Access Credentials
addSectionHeader('3. Initial System Access & Default Credentials');

const tableTop = doc.y;
doc.rect(50, tableTop, 495, 22).fill('#e2e8f0');
doc.fillColor(DARK).fontSize(9).font('Helvetica-Bold');
doc.text('Role', 60, tableTop + 6);
doc.text('Username / Email', 160, tableTop + 6);
doc.text('Default Password', 320, tableTop + 6);
doc.text('Portal URL', 440, tableTop + 6);

let y = tableTop + 22;
const credentials = [
  { role: 'Administrator', user: 'admin', pass: 'password123', url: '/admin-login' },
  { role: 'Manager', user: 'manager', pass: 'password123', url: '/login' },
  { role: 'Employee', user: 'employee', pass: 'password123', url: '/login' }
];

doc.font('Helvetica').fontSize(9).fillColor(DARK);
credentials.forEach((row, i) => {
  if (i % 2 === 1) doc.rect(50, y, 495, 20).fill('#f8fafc').fillColor(DARK);
  doc.text(row.role, 60, y + 5);
  doc.text(row.user, 160, y + 5);
  doc.text(row.pass, 320, y + 5);
  doc.text(row.url, 440, y + 5);
  y += 20;
});

doc.y = y + 15;

// Section 4: Installation & Running Instructions
addSectionHeader('4. How to Setup & Run the Application');

addSubHeader('Prerequisites');
addBulletPoint('Java JDK', 'Version 17 or higher');
addBulletPoint('Node.js & npm', 'Node v18+ and npm v9+');
addBulletPoint('MySQL Server', 'MySQL 8.0+ running on localhost:3306');

addSubHeader('Step 1: Database Setup');
addParagraph(
  'Create a MySQL database named leave_management. Update backend/src/main/resources/application.properties if your MySQL username or password differs from root / root:'
);
doc.font('Courier').fontSize(8.5).fillColor('#334155').text(
  'spring.datasource.url=jdbc:mysql://localhost:3306/leave_management?createDatabaseIfNotExist=true\nspring.datasource.username=root\nspring.datasource.password=root',
  60, doc.y, { width: 475 }
);

doc.moveDown();

addSubHeader('Step 2: Start Backend Server (Spring Boot)');
addParagraph('Open a terminal in the backend directory and execute:');
doc.font('Courier-Bold').fontSize(9).fillColor(PRIMARY).text('cd backend\n.\\mvnw.cmd spring-boot:run', 60, doc.y);

doc.moveDown();

addSubHeader('Step 3: Start Frontend Client (Angular)');
addParagraph('Open a second terminal in the frontend directory and execute:');
doc.font('Courier-Bold').fontSize(9).fillColor(ACCENT).text('cd frontend\nnpm start', 60, doc.y);

doc.moveDown();

addSubHeader('Step 4: Access in Browser');
addParagraph('Once both servers are active, navigate to: http://localhost:4200');

doc.moveDown();

// Footer Generator
function addSectionHeader(title) {
  doc.moveDown(0.5);
  doc.fillColor(PRIMARY).fontSize(14).font('Helvetica-Bold').text(title);
  doc.strokeColor(SECONDARY).lineWidth(1).moveTo(50, doc.y + 2).lineTo(545, doc.y + 2).stroke();
  doc.moveDown(0.5);
}

function addSubHeader(title) {
  doc.fillColor(DARK).fontSize(11).font('Helvetica-Bold').text(title);
  doc.moveDown(0.2);
}

function addParagraph(text) {
  doc.fillColor(DARK).fontSize(9.5).font('Helvetica').text(text, { width: 495, lineGap: 2 });
  doc.moveDown(0.3);
}

function addBulletPoint(label, description) {
  doc.fillColor(DARK).fontSize(9.5).font('Helvetica-Bold').text('• ' + label + ': ', { continued: true });
  doc.font('Helvetica').fillColor(DARK).text(description);
  doc.moveDown(0.2);
}

// End Document
doc.end();

console.log('PDF Generated Successfully at:', outputPath);
