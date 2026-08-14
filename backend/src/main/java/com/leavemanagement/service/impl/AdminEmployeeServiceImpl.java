package com.leavemanagement.service.impl;

import com.leavemanagement.dto.*;
import com.leavemanagement.entity.*;
import com.leavemanagement.exception.ResourceNotFoundException;
import com.leavemanagement.repository.*;
import com.leavemanagement.service.AdminEmployeeService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AdminEmployeeServiceImpl implements AdminEmployeeService {

    private final EmployeeRepository employeeRepository;
    private final UserRepository userRepository;
    private final DepartmentRepository departmentRepository;
    private final LeaveTypeRepository leaveTypeRepository;
    private final LeaveBalanceRepository leaveBalanceRepository;
    private final AuditLogRepository auditLogRepository;
    private final NotificationRepository notificationRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    @Transactional(readOnly = true)
    public List<AdminEmployeeDetailDto> getAllEmployees() {
        return employeeRepository.findAll().stream()
                .map(this::mapToAdminDetailDto)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public AdminEmployeeDetailDto getEmployeeDetail(Long id) {
        Employee employee = employeeRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Employee", "id", id));
        return mapToAdminDetailDto(employee);
    }

    @Override
    @Transactional
    public AdminEmployeeDetailDto createEmployee(AdminCreateEmployeeRequest request) {
        if (employeeRepository.existsByEmployeeCode(request.getEmployeeCode().trim())) {
            throw new IllegalArgumentException("Employee code '" + request.getEmployeeCode() + "' is already registered.");
        }
        if (userRepository.existsByEmail(request.getEmail().trim())) {
            throw new IllegalArgumentException("Email address '" + request.getEmail() + "' is already registered.");
        }

        Department department = departmentRepository.findById(request.getDepartmentId())
                .orElseThrow(() -> new ResourceNotFoundException("Department", "id", request.getDepartmentId()));

        Employee manager = null;
        if (request.getManagerId() != null) {
            manager = employeeRepository.findById(request.getManagerId()).orElse(null);
        }

        // 1. Create User Account (BCrypt encoded password)
        User user = userRepository.save(User.builder()
                .username(request.getEmployeeCode().trim().toLowerCase())
                .email(request.getEmail().trim())
                .password(passwordEncoder.encode(request.getPassword()))
                .role(request.getRole())
                .enabled(true)
                .build());

        // 2. Create Employee Record
        Employee employee = employeeRepository.save(Employee.builder()
                .employeeCode(request.getEmployeeCode().trim())
                .firstName(request.getFirstName().trim())
                .lastName(request.getLastName().trim())
                .email(request.getEmail().trim())
                .phone(request.getPhone() != null ? request.getPhone().trim() : null)
                .dateOfBirth(request.getDateOfBirth())
                .joiningDate(request.getJoiningDate() != null ? request.getJoiningDate() : LocalDate.now())
                .department(department)
                .designation(request.getDesignation() != null ? request.getDesignation().trim() : "Staff Member")
                .manager(manager)
                .user(user)
                .status(EmployeeStatus.ACTIVE)
                .build());

        // 3. Initialize Leave Balances for Current Year
        int currentYear = LocalDate.now().getYear();
        List<LeaveType> activeTypes = leaveTypeRepository.findByStatus(LeaveTypeStatus.ACTIVE);
        for (LeaveType lt : activeTypes) {
            leaveBalanceRepository.save(LeaveBalance.builder()
                    .employee(employee)
                    .leaveType(lt)
                    .year(currentYear)
                    .allocatedDays(lt.getAnnualAllocation())
                    .usedDays(0.0)
                    .pendingDays(0.0)
                    .remainingDays(lt.getAnnualAllocation())
                    .build());
        }

        User currentUser = getCurrentUser();
        auditLogRepository.save(AuditLog.builder()
                .user(currentUser)
                .action("EMPLOYEE_CREATED")
                .entityType("Employee")
                .entityId(employee.getId())
                .description(String.format("Admin created employee account %s (%s) with role %s",
                        employee.getFirstName() + " " + employee.getLastName(), employee.getEmployeeCode(), user.getRole()))
                .build());

        return mapToAdminDetailDto(employee);
    }

    @Override
    @Transactional
    public AdminEmployeeDetailDto updateEmployee(Long id, AdminUpdateEmployeeRequest request) {
        Employee employee = employeeRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Employee", "id", id));

        Department department = departmentRepository.findById(request.getDepartmentId())
                .orElseThrow(() -> new ResourceNotFoundException("Department", "id", request.getDepartmentId()));

        Employee manager = null;
        if (request.getManagerId() != null) {
            manager = employeeRepository.findById(request.getManagerId()).orElse(null);
        }

        // Update Employee details
        employee.setFirstName(request.getFirstName().trim());
        employee.setLastName(request.getLastName().trim());
        employee.setPhone(request.getPhone() != null ? request.getPhone().trim() : null);
        employee.setDateOfBirth(request.getDateOfBirth());
        if (request.getJoiningDate() != null) {
            employee.setJoiningDate(request.getJoiningDate());
        }
        employee.setDepartment(department);
        employee.setDesignation(request.getDesignation() != null ? request.getDesignation().trim() : employee.getDesignation());
        employee.setManager(manager);
        employee.setStatus(request.getStatus());

        // Update User account role & enabled status
        User user = employee.getUser();
        if (user != null) {
            user.setRole(request.getRole());
            user.setEnabled(request.getStatus() == EmployeeStatus.ACTIVE);
            userRepository.save(user);
        }

        Employee updated = employeeRepository.save(employee);

        User currentUser = getCurrentUser();
        auditLogRepository.save(AuditLog.builder()
                .user(currentUser)
                .action("EMPLOYEE_UPDATED")
                .entityType("Employee")
                .entityId(updated.getId())
                .description(String.format("Admin updated profile details for employee %s (%s)",
                        updated.getFirstName() + " " + updated.getLastName(), updated.getEmployeeCode()))
                .build());

        return mapToAdminDetailDto(updated);
    }

    @Override
    @Transactional
    public AdminEmployeeDetailDto toggleEmployeeStatus(Long id) {
        Employee employee = employeeRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Employee", "id", id));

        EmployeeStatus newStatus = (employee.getStatus() == EmployeeStatus.ACTIVE)
                ? EmployeeStatus.INACTIVE
                : EmployeeStatus.ACTIVE;

        employee.setStatus(newStatus);

        User user = employee.getUser();
        if (user != null) {
            user.setEnabled(newStatus == EmployeeStatus.ACTIVE);
            userRepository.save(user);
        }

        Employee updated = employeeRepository.save(employee);

        User currentUser = getCurrentUser();
        auditLogRepository.save(AuditLog.builder()
                .user(currentUser)
                .action("EMPLOYEE_STATUS_CHANGED")
                .entityType("Employee")
                .entityId(updated.getId())
                .description(String.format("Admin changed status for employee %s to %s",
                        updated.getFirstName() + " " + updated.getLastName(), newStatus))
                .build());

        return mapToAdminDetailDto(updated);
    }

    @Override
    @Transactional
    public AdminEmployeeDetailDto updateEmployeeLeaveBalance(Long id, AdminUpdateLeaveBalanceRequest request) {
        Employee employee = employeeRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Employee", "id", id));

        LeaveBalance balance = leaveBalanceRepository.findById(request.getLeaveBalanceId())
                .orElseThrow(() -> new ResourceNotFoundException("LeaveBalance", "id", request.getLeaveBalanceId()));

        balance.setAllocatedDays(request.getAllocatedDays());
        balance.setRemainingDays(balance.getAllocatedDays() - balance.getUsedDays() - balance.getPendingDays());
        leaveBalanceRepository.save(balance);

        User currentUser = getCurrentUser();
        auditLogRepository.save(AuditLog.builder()
                .user(currentUser)
                .action("LEAVE_BALANCE_UPDATED")
                .entityType("LeaveBalance")
                .entityId(balance.getId())
                .description(String.format("Admin updated %s balance for %s to %.1f days",
                        balance.getLeaveType().getName(), employee.getFirstName() + " " + employee.getLastName(), request.getAllocatedDays()))
                .build());

        return mapToAdminDetailDto(employee);
    }

    @Override
    @Transactional(readOnly = true)
    public List<DepartmentDto> getDepartments() {
        return departmentRepository.findAll().stream()
                .map(d -> DepartmentDto.builder()
                        .id(d.getId())
                        .name(d.getName())
                        .description(d.getDescription())
                        .status(d.getStatus())
                        .build())
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<ManagerOptionDto> getManagers() {
        return employeeRepository.findAll().stream()
                .filter(e -> e.getStatus() == EmployeeStatus.ACTIVE)
                .map(e -> ManagerOptionDto.builder()
                        .id(e.getId())
                        .employeeCode(e.getEmployeeCode())
                        .name(e.getFirstName() + " " + e.getLastName())
                        .designation(e.getDesignation())
                        .departmentName(e.getDepartment() != null ? e.getDepartment().getName() : "")
                        .build())
                .collect(Collectors.toList());
    }

    private User getCurrentUser() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !auth.isAuthenticated()) return null;
        return userRepository.findByUsername(auth.getName())
                .or(() -> userRepository.findByEmail(auth.getName()))
                .orElse(null);
    }

    private AdminEmployeeDetailDto mapToAdminDetailDto(Employee emp) {
        User user = emp.getUser();
        int currentYear = LocalDate.now().getYear();
        List<LeaveBalance> balances = leaveBalanceRepository.findByEmployeeIdAndYear(emp.getId(), currentYear);

        List<LeaveBalanceResponseDto> balanceDtos = balances.stream()
                .map(b -> {
                    double available = b.getAllocatedDays() - b.getUsedDays() - b.getPendingDays();
                    return LeaveBalanceResponseDto.builder()
                            .id(b.getId())
                            .leaveTypeId(b.getLeaveType().getId())
                            .leaveTypeName(b.getLeaveType().getName())
                            .year(b.getYear())
                            .allocatedDays(b.getAllocatedDays())
                            .usedDays(b.getUsedDays())
                            .pendingDays(b.getPendingDays())
                            .availableDays(Math.max(0.0, available))
                            .build();
                })
                .collect(Collectors.toList());

        AdminEmployeeDetailDto.AdminEmployeeDetailDtoBuilder builder = AdminEmployeeDetailDto.builder()
                .id(emp.getId())
                .employeeCode(emp.getEmployeeCode())
                .firstName(emp.getFirstName())
                .lastName(emp.getLastName())
                .fullName(emp.getFirstName() + " " + emp.getLastName())
                .email(emp.getEmail())
                .phone(emp.getPhone())
                .dateOfBirth(emp.getDateOfBirth())
                .joiningDate(emp.getJoiningDate())
                .designation(emp.getDesignation())
                .status(emp.getStatus())
                .createdAt(emp.getCreatedAt())
                .updatedAt(emp.getUpdatedAt())
                .leaveBalances(balanceDtos);

        if (emp.getDepartment() != null) {
            builder.departmentId(emp.getDepartment().getId());
            builder.departmentName(emp.getDepartment().getName());
        }

        if (emp.getManager() != null) {
            builder.managerId(emp.getManager().getId());
            builder.managerName(emp.getManager().getFirstName() + " " + emp.getManager().getLastName());
        }

        if (user != null) {
            builder.role(user.getRole());
            builder.userEnabled(user.isEnabled());
        } else {
            builder.role(Role.EMPLOYEE);
            builder.userEnabled(true);
        }

        return builder.build();
    }
}
