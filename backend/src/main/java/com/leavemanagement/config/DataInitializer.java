package com.leavemanagement.config;

import com.leavemanagement.entity.*;
import com.leavemanagement.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

@Component
@RequiredArgsConstructor
public class DataInitializer implements CommandLineRunner {

    private final UserRepository userRepository;
    private final DepartmentRepository departmentRepository;
    private final EmployeeRepository employeeRepository;
    private final LeaveTypeRepository leaveTypeRepository;
    private final LeaveBalanceRepository leaveBalanceRepository;
    private final NotificationRepository notificationRepository;
    private final AuditLogRepository auditLogRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    @Transactional
    public void run(String... args) throws Exception {
        // Ensure standard user passwords are properly BCrypt encoded
        ensureDefaultUsersAndPasswords();

        if (departmentRepository.count() > 0) {
            return; // Seed data already initialized
        }

        // 1. Seed Departments
        Department engineering = departmentRepository.save(Department.builder()
                .name("Engineering")
                .description("Software Engineering and Infrastructure Operations")
                .status(DepartmentStatus.ACTIVE)
                .build());

        Department hr = departmentRepository.save(Department.builder()
                .name("Human Resources")
                .description("People Operations, Talent Management and Compliance")
                .status(DepartmentStatus.ACTIVE)
                .build());

        Department finance = departmentRepository.save(Department.builder()
                .name("Finance")
                .description("Financial Accounting, Payroll and Budgeting")
                .status(DepartmentStatus.ACTIVE)
                .build());

        // 2. Seed Leave Types
        LeaveType annualLeave = leaveTypeRepository.save(LeaveType.builder()
                .name("Annual Leave")
                .description("Paid time off for vacation and personal rest")
                .annualAllocation(18.0)
                .carryForwardAllowed(true)
                .maxCarryForwardDays(5)
                .status(LeaveTypeStatus.ACTIVE)
                .build());

        LeaveType sickLeave = leaveTypeRepository.save(LeaveType.builder()
                .name("Sick Leave")
                .description("Paid leave for medical recovery and health care")
                .annualAllocation(12.0)
                .carryForwardAllowed(false)
                .maxCarryForwardDays(0)
                .status(LeaveTypeStatus.ACTIVE)
                .build());

        LeaveType casualLeave = leaveTypeRepository.save(LeaveType.builder()
                .name("Casual Leave")
                .description("Short leave for urgent personal matters")
                .annualAllocation(6.0)
                .carryForwardAllowed(false)
                .maxCarryForwardDays(0)
                .status(LeaveTypeStatus.ACTIVE)
                .build());

        LeaveType unpaidLeave = leaveTypeRepository.save(LeaveType.builder()
                .name("Unpaid Leave")
                .description("Extended time off without salary pay")
                .annualAllocation(30.0)
                .carryForwardAllowed(false)
                .maxCarryForwardDays(0)
                .status(LeaveTypeStatus.ACTIVE)
                .build());

        // 3. Seed Users & Employees

        // Admin User & Employee
        User adminUser = userRepository.save(User.builder()
                .username("admin")
                .email("admin@company.com")
                .password(passwordEncoder.encode("admin123"))
                .role(Role.ADMIN)
                .enabled(true)
                .build());

        Employee adminEmp = employeeRepository.save(Employee.builder()
                .employeeCode("EMP001")
                .firstName("System")
                .lastName("Administrator")
                .email("admin@company.com")
                .phone("+1-555-0101")
                .dateOfBirth(LocalDate.of(1988, 5, 12))
                .joiningDate(LocalDate.of(2020, 1, 15))
                .department(hr)
                .designation("HR & System Administrator")
                .user(adminUser)
                .status(EmployeeStatus.ACTIVE)
                .build());

        // Manager User & Employee
        User managerUser = userRepository.save(User.builder()
                .username("manager")
                .email("manager@company.com")
                .password(passwordEncoder.encode("manager123"))
                .role(Role.MANAGER)
                .enabled(true)
                .build());

        Employee managerEmp = employeeRepository.save(Employee.builder()
                .employeeCode("EMP002")
                .firstName("Sarah")
                .lastName("Connor")
                .email("manager@company.com")
                .phone("+1-555-0102")
                .dateOfBirth(LocalDate.of(1990, 8, 22))
                .joiningDate(LocalDate.of(2021, 3, 1))
                .department(engineering)
                .designation("Engineering Manager")
                .user(managerUser)
                .status(EmployeeStatus.ACTIVE)
                .build());

        // Standard Employee User & Employee
        User empUser = userRepository.save(User.builder()
                .username("employee")
                .email("employee@company.com")
                .password(passwordEncoder.encode("employee123"))
                .role(Role.EMPLOYEE)
                .enabled(true)
                .build());

        Employee standardEmp = employeeRepository.save(Employee.builder()
                .employeeCode("EMP003")
                .firstName("John")
                .lastName("Doe")
                .email("employee@company.com")
                .phone("+1-555-0103")
                .dateOfBirth(LocalDate.of(1995, 11, 4))
                .joiningDate(LocalDate.of(2022, 6, 10))
                .department(engineering)
                .designation("Software Engineer")
                .manager(managerEmp)
                .user(empUser)
                .status(EmployeeStatus.ACTIVE)
                .build());

        // 4. Seed Leave Balances for 2026
        int currentYear = 2026;
        List<Employee> allEmployees = List.of(adminEmp, managerEmp, standardEmp);
        List<LeaveType> allLeaveTypes = List.of(annualLeave, sickLeave, casualLeave, unpaidLeave);

        for (Employee emp : allEmployees) {
            for (LeaveType lt : allLeaveTypes) {
                leaveBalanceRepository.save(LeaveBalance.builder()
                        .employee(emp)
                        .leaveType(lt)
                        .year(currentYear)
                        .allocatedDays(lt.getAnnualAllocation())
                        .usedDays(0.0)
                        .pendingDays(0.0)
                        .remainingDays(lt.getAnnualAllocation())
                        .build());
            }
        }

        // 5. Seed Welcome Notification & Audit Log
        notificationRepository.save(Notification.builder()
                .user(empUser)
                .title("Welcome to Leave Management System")
                .message("Your account has been activated. You can now apply for leaves and view your leave balance.")
                .type(NotificationType.SYSTEM)
                .isRead(false)
                .build());

        auditLogRepository.save(AuditLog.builder()
                .user(adminUser)
                .action("SYSTEM_INITIALIZATION")
                .entityType("System")
                .entityId(1L)
                .description("Initial seed data created including departments, leave types, and default users.")
                .build());
    }

    private void ensureDefaultUsersAndPasswords() {
        userRepository.findByUsername("admin").ifPresent(user -> {
            if (!user.getPassword().startsWith("$2a$")) {
                user.setPassword(passwordEncoder.encode("admin123"));
                userRepository.save(user);
            }
        });

        userRepository.findByUsername("manager").ifPresent(user -> {
            if (!user.getPassword().startsWith("$2a$")) {
                user.setPassword(passwordEncoder.encode("manager123"));
                userRepository.save(user);
            }
        });

        userRepository.findByUsername("employee").ifPresent(user -> {
            if (!user.getPassword().startsWith("$2a$")) {
                user.setPassword(passwordEncoder.encode("employee123"));
                userRepository.save(user);
            }
        });
    }
}
