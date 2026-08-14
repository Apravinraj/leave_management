package com.leavemanagement.service.impl;

import com.leavemanagement.dto.*;
import com.leavemanagement.entity.*;
import com.leavemanagement.exception.ResourceNotFoundException;
import com.leavemanagement.repository.*;
import com.leavemanagement.service.AuditLogService;
import com.leavemanagement.service.LeaveService;
import com.leavemanagement.service.NotificationService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class LeaveServiceImpl implements LeaveService {

    private final LeaveTypeRepository leaveTypeRepository;
    private final LeaveBalanceRepository leaveBalanceRepository;
    private final LeaveRequestRepository leaveRequestRepository;
    private final EmployeeRepository employeeRepository;
    private final UserRepository userRepository;
    private final LeaveApprovalRepository leaveApprovalRepository;
    private final NotificationService notificationService;
    private final AuditLogService auditLogService;

    @Override
    @Transactional(readOnly = true)
    public List<LeaveTypeResponseDto> getActiveLeaveTypes() {
        return leaveTypeRepository.findByStatus(LeaveTypeStatus.ACTIVE).stream()
                .map(lt -> LeaveTypeResponseDto.builder()
                        .id(lt.getId())
                        .name(lt.getName())
                        .description(lt.getDescription())
                        .annualAllocation(lt.getAnnualAllocation())
                        .carryForwardAllowed(lt.getCarryForwardAllowed())
                        .maxCarryForwardDays(lt.getMaxCarryForwardDays())
                        .status(lt.getStatus())
                        .build())
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<LeaveBalanceResponseDto> getEmployeeLeaveBalances(String username, Integer year) {
        if (year == null) {
            year = LocalDate.now().getYear();
        }

        User user = userRepository.findByUsername(username)
                .or(() -> userRepository.findByEmail(username))
                .orElseThrow(() -> new ResourceNotFoundException("User", "username", username));

        Employee employee = employeeRepository.findByUserId(user.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Employee profile", "userId", user.getId()));

        List<LeaveBalance> balances = leaveBalanceRepository.findByEmployeeIdAndYear(employee.getId(), year);

        return balances.stream()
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
    }

    @Override
    @Transactional
    public LeaveRequestResponseDto applyLeave(String username, CreateLeaveRequestDto request) {
        // Business Rule 1 & 2: Date validations
        LocalDate today = LocalDate.now();
        if (request.getStartDate().isBefore(today)) {
            throw new IllegalArgumentException("Start date cannot be in the past.");
        }
        if (request.getEndDate().isBefore(request.getStartDate())) {
            throw new IllegalArgumentException("End date cannot be before start date.");
        }

        // Business Rule 3: Exclude Saturdays and Sundays (Working Days Only)
        double numberOfDays = 0.0;
        LocalDate current = request.getStartDate();
        while (!current.isAfter(request.getEndDate())) {
            if (current.getDayOfWeek() != DayOfWeek.SATURDAY && current.getDayOfWeek() != DayOfWeek.SUNDAY) {
                numberOfDays += 1.0;
            }
            current = current.plusDays(1);
        }

        if (numberOfDays <= 0.0) {
            throw new IllegalArgumentException("Selected date range consists only of weekends (Saturday & Sunday). Please select valid working days.");
        }

        User user = userRepository.findByUsername(username)
                .or(() -> userRepository.findByEmail(username))
                .orElseThrow(() -> new ResourceNotFoundException("User", "username", username));

        Employee employee = employeeRepository.findByUserId(user.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Employee profile", "userId", user.getId()));

        // Business Rule 5 & 6: Overlap check against PENDING & APPROVED requests
        List<LeaveRequest> overlapping = leaveRequestRepository.findOverlappingRequests(
                employee.getId(), request.getStartDate(), request.getEndDate()
        );

        if (!overlapping.isEmpty()) {
            throw new IllegalArgumentException("You already have a pending or approved leave request during this period.");
        }

        LeaveType leaveType = leaveTypeRepository.findById(request.getLeaveTypeId())
                .orElseThrow(() -> new ResourceNotFoundException("LeaveType", "id", request.getLeaveTypeId()));

        int currentYear = request.getStartDate().getYear();

        // Retrieve or initialize LeaveBalance for this employee & leave type
        LeaveBalance balance = leaveBalanceRepository
                .findByEmployeeIdAndLeaveTypeIdAndYear(employee.getId(), leaveType.getId(), currentYear)
                .orElseGet(() -> leaveBalanceRepository.save(LeaveBalance.builder()
                        .employee(employee)
                        .leaveType(leaveType)
                        .year(currentYear)
                        .allocatedDays(leaveType.getAnnualAllocation())
                        .usedDays(0.0)
                        .pendingDays(0.0)
                        .remainingDays(leaveType.getAnnualAllocation())
                        .build()));

        // Business Rule 4: Check available balance
        double availableDays = balance.getAllocatedDays() - balance.getUsedDays() - balance.getPendingDays();
        if (availableDays < numberOfDays) {
            throw new IllegalArgumentException(
                    String.format("Insufficient leave balance for '%s'. Available: %.1f day(s), Requested: %.1f day(s).",
                            leaveType.getName(), availableDays, numberOfDays)
            );
        }

        // Business Rule 7: Pending leave affects pendingDays
        balance.setPendingDays(balance.getPendingDays() + numberOfDays);
        balance.setRemainingDays(balance.getAllocatedDays() - balance.getUsedDays() - balance.getPendingDays());
        leaveBalanceRepository.save(balance);

        // Save LeaveRequest with status PENDING
        LeaveRequest leaveRequest = leaveRequestRepository.save(LeaveRequest.builder()
                .employee(employee)
                .leaveType(leaveType)
                .startDate(request.getStartDate())
                .endDate(request.getEndDate())
                .numberOfDays(numberOfDays)
                .reason(request.getReason().trim())
                .status(LeaveRequestStatus.PENDING)
                .build());

        // Sub-transaction Notifications (REQUIRES_NEW)
        notificationService.createNotification(
                user,
                "Leave Application Submitted",
                String.format("Your leave request for %s (%.1f day(s)) from %s to %s has been submitted.",
                        leaveType.getName(), numberOfDays, request.getStartDate(), request.getEndDate()),
                NotificationType.LEAVE_SUBMITTED
        );

        if (employee.getManager() != null && employee.getManager().getUser() != null) {
            notificationService.createNotification(
                    employee.getManager().getUser(),
                    "New Team Leave Request",
                    String.format("%s %s submitted a leave application for %s (%.1f day(s)).",
                            employee.getFirstName(), employee.getLastName(), leaveType.getName(), numberOfDays),
                    NotificationType.NEW_TEAM_LEAVE_REQUEST
            );
        }

        // Sub-transaction Audit Log (REQUIRES_NEW)
        auditLogService.logEvent(
                user,
                "LEAVE_APPLIED",
                "LeaveRequest",
                leaveRequest.getId(),
                String.format("Employee applied for %.1f day(s) of %s from %s to %s",
                        numberOfDays, leaveType.getName(), request.getStartDate(), request.getEndDate())
        );

        return mapToResponseDto(leaveRequest);
    }

    @Override
    @Transactional(readOnly = true)
    public List<LeaveRequestResponseDto> getMyLeaveRequests(String username) {
        User user = userRepository.findByUsername(username)
                .or(() -> userRepository.findByEmail(username))
                .orElseThrow(() -> new ResourceNotFoundException("User", "username", username));

        Employee employee = employeeRepository.findByUserId(user.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Employee profile", "userId", user.getId()));

        List<LeaveRequest> requests = leaveRequestRepository.findByEmployeeId(employee.getId());

        return requests.stream()
                .map(this::mapToResponseDto)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional
    public LeaveRequestResponseDto cancelLeaveRequest(String username, Long id) {
        User user = userRepository.findByUsername(username)
                .or(() -> userRepository.findByEmail(username))
                .orElseThrow(() -> new ResourceNotFoundException("User", "username", username));

        LeaveRequest leaveRequest = leaveRequestRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("LeaveRequest", "id", id));

        // Backend Authorization: Verify ownership
        if (leaveRequest.getEmployee().getUser() == null || !leaveRequest.getEmployee().getUser().getId().equals(user.getId())) {
            throw new AccessDeniedException("You are not authorized to cancel this leave request.");
        }

        // Validation: Only PENDING requests can be cancelled
        if (leaveRequest.getStatus() != LeaveRequestStatus.PENDING) {
            throw new IllegalArgumentException("Only leave requests in PENDING status can be cancelled.");
        }

        // Update status to CANCELLED and set cancelledAt
        leaveRequest.setStatus(LeaveRequestStatus.CANCELLED);
        leaveRequest.setCancelledAt(LocalDateTime.now());

        // Restore Leave Balance: Subtract from pendingDays
        int requestYear = leaveRequest.getStartDate().getYear();
        leaveBalanceRepository.findByEmployeeIdAndLeaveTypeIdAndYear(
                leaveRequest.getEmployee().getId(),
                leaveRequest.getLeaveType().getId(),
                requestYear
        ).ifPresent(balance -> {
            double newPending = Math.max(0.0, balance.getPendingDays() - leaveRequest.getNumberOfDays());
            balance.setPendingDays(newPending);
            balance.setRemainingDays(balance.getAllocatedDays() - balance.getUsedDays() - balance.getPendingDays());
            leaveBalanceRepository.save(balance);
        });

        LeaveRequest updatedRequest = leaveRequestRepository.save(leaveRequest);

        // Sub-transaction Notifications & Audit Logs
        notificationService.createNotification(
                user,
                "Leave Request Cancelled",
                String.format("Your pending leave request #%d (%s) has been cancelled.",
                        updatedRequest.getId(), updatedRequest.getLeaveType().getName()),
                NotificationType.LEAVE_CANCELLED
        );

        if (leaveRequest.getEmployee().getManager() != null && leaveRequest.getEmployee().getManager().getUser() != null) {
            notificationService.createNotification(
                    leaveRequest.getEmployee().getManager().getUser(),
                    "Team Leave Cancelled",
                    String.format("%s %s cancelled their pending leave request #%d.",
                            leaveRequest.getEmployee().getFirstName(), leaveRequest.getEmployee().getLastName(), updatedRequest.getId()),
                    NotificationType.LEAVE_CANCELLED
            );
        }

        auditLogService.logEvent(
                user,
                "LEAVE_CANCELLED",
                "LeaveRequest",
                updatedRequest.getId(),
                "Employee cancelled pending leave request #" + updatedRequest.getId()
        );

        return mapToResponseDto(updatedRequest);
    }

    // =========================================================================
    // MANAGER & ADMIN SERVICES
    // =========================================================================

    @Override
    @Transactional(readOnly = true)
    public ManagerDashboardStatsDto getManagerDashboardStats(String username) {
        User user = userRepository.findByUsername(username)
                .or(() -> userRepository.findByEmail(username))
                .orElseThrow(() -> new ResourceNotFoundException("User", "username", username));

        boolean isAdmin = user.getRole() == Role.ADMIN;
        List<LeaveRequest> teamRequests = getTeamRequestsForUser(user, isAdmin);

        long totalTeamMembers;
        if (isAdmin) {
            totalTeamMembers = employeeRepository.count();
        } else {
            Employee managerEmp = employeeRepository.findByUserId(user.getId()).orElse(null);
            totalTeamMembers = managerEmp != null ? employeeRepository.findByManagerId(managerEmp.getId()).size() : 0;
        }

        LocalDate today = LocalDate.now();

        long pending = teamRequests.stream().filter(r -> r.getStatus() == LeaveRequestStatus.PENDING).count();
        long approved = teamRequests.stream().filter(r -> r.getStatus() == LeaveRequestStatus.APPROVED).count();
        long rejected = teamRequests.stream().filter(r -> r.getStatus() == LeaveRequestStatus.REJECTED).count();

        long currentlyOnLeave = teamRequests.stream()
                .filter(r -> r.getStatus() == LeaveRequestStatus.APPROVED
                        && !r.getStartDate().isAfter(today)
                        && !r.getEndDate().isBefore(today))
                .count();

        long upcoming = teamRequests.stream()
                .filter(r -> r.getStatus() == LeaveRequestStatus.APPROVED
                        && r.getStartDate().isAfter(today))
                .count();

        return ManagerDashboardStatsDto.builder()
                .totalTeamMembers(totalTeamMembers)
                .pendingRequestsCount(pending)
                .approvedRequestsCount(approved)
                .rejectedRequestsCount(rejected)
                .currentlyOnLeaveCount(currentlyOnLeave)
                .upcomingLeavesCount(upcoming)
                .build();
    }

    @Override
    @Transactional(readOnly = true)
    public List<LeaveRequestResponseDto> getPendingTeamRequests(String username) {
        User user = userRepository.findByUsername(username)
                .or(() -> userRepository.findByEmail(username))
                .orElseThrow(() -> new ResourceNotFoundException("User", "username", username));

        boolean isAdmin = user.getRole() == Role.ADMIN;
        List<LeaveRequest> teamRequests = getTeamRequestsForUser(user, isAdmin);

        return teamRequests.stream()
                .filter(r -> r.getStatus() == LeaveRequestStatus.PENDING)
                .map(this::mapToResponseDto)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<LeaveRequestResponseDto> getTeamLeaveHistory(String username) {
        User user = userRepository.findByUsername(username)
                .or(() -> userRepository.findByEmail(username))
                .orElseThrow(() -> new ResourceNotFoundException("User", "username", username));

        boolean isAdmin = user.getRole() == Role.ADMIN;
        List<LeaveRequest> teamRequests = getTeamRequestsForUser(user, isAdmin);

        return teamRequests.stream()
                .map(this::mapToResponseDto)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional
    public LeaveRequestResponseDto approveLeaveRequest(String username, Long id) {
        User user = userRepository.findByUsername(username)
                .or(() -> userRepository.findByEmail(username))
                .orElseThrow(() -> new ResourceNotFoundException("User", "username", username));

        LeaveRequest request = leaveRequestRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("LeaveRequest", "id", id));

        // Authorization & Safety Validation
        validateManagerReviewPermission(user, request);

        if (request.getStatus() == LeaveRequestStatus.CANCELLED) {
            throw new IllegalArgumentException("Cannot approve a cancelled leave request.");
        }
        if (request.getStatus() == LeaveRequestStatus.APPROVED) {
            throw new IllegalArgumentException("Leave request is already approved.");
        }

        Employee reviewerEmployee = employeeRepository.findByUserId(user.getId()).orElse(null);

        // Update Request State
        request.setStatus(LeaveRequestStatus.APPROVED);
        request.setReviewedBy(reviewerEmployee);
        request.setReviewedAt(LocalDateTime.now());
        LeaveRequest updated = leaveRequestRepository.save(request);

        // Update Leave Balance (Pending -> Used)
        int requestYear = request.getStartDate().getYear();
        leaveBalanceRepository.findByEmployeeIdAndLeaveTypeIdAndYear(
                request.getEmployee().getId(),
                request.getLeaveType().getId(),
                requestYear
        ).ifPresent(balance -> {
            double newPending = Math.max(0.0, balance.getPendingDays() - request.getNumberOfDays());
            double newUsed = balance.getUsedDays() + request.getNumberOfDays();
            balance.setPendingDays(newPending);
            balance.setUsedDays(newUsed);
            balance.setRemainingDays(balance.getAllocatedDays() - balance.getUsedDays() - balance.getPendingDays());
            leaveBalanceRepository.save(balance);
        });

        // Record Approval Audit Entity
        if (reviewerEmployee != null) {
            leaveApprovalRepository.save(LeaveApproval.builder()
                    .leaveRequest(updated)
                    .approver(reviewerEmployee)
                    .action(ApprovalAction.APPROVED)
                    .comments("Approved leave request for " + updated.getNumberOfDays() + " day(s)")
                    .actionDate(LocalDateTime.now())
                    .build());
        }

        // Sub-transaction Notification & Audit Log
        if (request.getEmployee().getUser() != null) {
            notificationService.createNotification(
                    request.getEmployee().getUser(),
                    "Leave Request Approved",
                    String.format("Your leave request for %s (%.1f day(s)) from %s to %s has been APPROVED.",
                            updated.getLeaveType().getName(), updated.getNumberOfDays(), updated.getStartDate(), updated.getEndDate()),
                    NotificationType.LEAVE_APPROVAL
            );
        }

        auditLogService.logEvent(
                user,
                "LEAVE_APPROVED",
                "LeaveRequest",
                updated.getId(),
                String.format("Manager approved leave request #%d for %s (%.1f day(s))",
                        updated.getId(), updated.getEmployee().getFirstName() + " " + updated.getEmployee().getLastName(), updated.getNumberOfDays())
        );

        return mapToResponseDto(updated);
    }

    @Override
    @Transactional
    public LeaveRequestResponseDto rejectLeaveRequest(String username, Long id, ReviewLeaveRequestDto dto) {
        User user = userRepository.findByUsername(username)
                .or(() -> userRepository.findByEmail(username))
                .orElseThrow(() -> new ResourceNotFoundException("User", "username", username));

        LeaveRequest request = leaveRequestRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("LeaveRequest", "id", id));

        // Authorization & Safety Validation
        validateManagerReviewPermission(user, request);

        if (request.getStatus() == LeaveRequestStatus.APPROVED) {
            throw new IllegalArgumentException("Cannot reject an already approved leave request.");
        }
        if (request.getStatus() == LeaveRequestStatus.CANCELLED) {
            throw new IllegalArgumentException("Cannot reject a cancelled leave request.");
        }

        Employee reviewerEmployee = employeeRepository.findByUserId(user.getId()).orElse(null);

        // Update Request State
        request.setStatus(LeaveRequestStatus.REJECTED);
        request.setRejectionReason(dto.getRejectionReason().trim());
        request.setReviewedBy(reviewerEmployee);
        request.setReviewedAt(LocalDateTime.now());
        LeaveRequest updated = leaveRequestRepository.save(request);

        // Restore Leave Balance (Release Pending Days)
        int requestYear = request.getStartDate().getYear();
        leaveBalanceRepository.findByEmployeeIdAndLeaveTypeIdAndYear(
                request.getEmployee().getId(),
                request.getLeaveType().getId(),
                requestYear
        ).ifPresent(balance -> {
            double newPending = Math.max(0.0, balance.getPendingDays() - request.getNumberOfDays());
            balance.setPendingDays(newPending);
            balance.setRemainingDays(balance.getAllocatedDays() - balance.getUsedDays() - balance.getPendingDays());
            leaveBalanceRepository.save(balance);
        });

        // Record Approval Audit Entity
        if (reviewerEmployee != null) {
            leaveApprovalRepository.save(LeaveApproval.builder()
                    .leaveRequest(updated)
                    .approver(reviewerEmployee)
                    .action(ApprovalAction.REJECTED)
                    .comments("Rejected: " + dto.getRejectionReason().trim())
                    .actionDate(LocalDateTime.now())
                    .build());
        }

        // Sub-transaction Notification & Audit Log
        if (request.getEmployee().getUser() != null) {
            notificationService.createNotification(
                    request.getEmployee().getUser(),
                    "Leave Request Rejected",
                    String.format("Your leave request for %s from %s to %s was REJECTED. Reason: %s",
                            updated.getLeaveType().getName(), updated.getStartDate(), updated.getEndDate(), dto.getRejectionReason().trim()),
                    NotificationType.LEAVE_REJECTION
            );
        }

        auditLogService.logEvent(
                user,
                "LEAVE_REJECTED",
                "LeaveRequest",
                updated.getId(),
                String.format("Manager rejected leave request #%d for %s. Reason: %s",
                        updated.getId(), updated.getEmployee().getFirstName() + " " + updated.getEmployee().getLastName(), dto.getRejectionReason().trim())
        );

        return mapToResponseDto(updated);
    }

    private List<LeaveRequest> getTeamRequestsForUser(User user, boolean isAdmin) {
        if (isAdmin) {
            return leaveRequestRepository.findAll();
        }

        Employee managerEmp = employeeRepository.findByUserId(user.getId()).orElse(null);
        if (managerEmp == null) {
            return new ArrayList<>();
        }

        return leaveRequestRepository.findByEmployeeManagerId(managerEmp.getId());
    }

    private void validateManagerReviewPermission(User user, LeaveRequest request) {
        if (user.getRole() == Role.ADMIN) {
            return; // Admin Override
        }

        Employee managerEmp = employeeRepository.findByUserId(user.getId()).orElse(null);
        if (managerEmp == null || request.getEmployee().getManager() == null
                || !request.getEmployee().getManager().getId().equals(managerEmp.getId())) {
            throw new AccessDeniedException("You are not authorized to approve or reject leave requests for this employee.");
        }
    }

    private LeaveRequestResponseDto mapToResponseDto(LeaveRequest lr) {
        LeaveRequestResponseDto dto = new LeaveRequestResponseDto();
        dto.setId(lr.getId());
        dto.setEmployeeId(lr.getEmployee().getId());
        dto.setEmployeeName(lr.getEmployee().getFirstName() + " " + lr.getEmployee().getLastName());
        dto.setEmployeeCode(lr.getEmployee().getEmployeeCode());
        dto.setLeaveTypeId(lr.getLeaveType().getId());
        dto.setLeaveTypeName(lr.getLeaveType().getName());
        dto.setStartDate(lr.getStartDate());
        dto.setEndDate(lr.getEndDate());
        dto.setNumberOfDays(lr.getNumberOfDays());
        dto.setReason(lr.getReason());
        dto.setStatus(lr.getStatus());
        dto.setAppliedAt(lr.getAppliedAt());
        dto.setReviewedAt(lr.getReviewedAt());
        if (lr.getReviewedBy() != null) {
            dto.setReviewedBy(lr.getReviewedBy().getFirstName() + " " + lr.getReviewedBy().getLastName());
        }
        dto.setRejectionReason(lr.getRejectionReason());
        dto.setCancelledAt(lr.getCancelledAt());
        return dto;
    }
}
