package com.leavemanagement.service.impl;

import com.leavemanagement.dto.AdminDashboardAnalyticsDto;
import com.leavemanagement.entity.*;
import com.leavemanagement.repository.*;
import com.leavemanagement.service.AdminDashboardService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.Month;
import java.time.format.TextStyle;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AdminDashboardServiceImpl implements AdminDashboardService {

    private final EmployeeRepository employeeRepository;
    private final DepartmentRepository departmentRepository;
    private final LeaveRequestRepository leaveRequestRepository;
    private final LeaveTypeRepository leaveTypeRepository;

    @Override
    @Transactional(readOnly = true)
    public AdminDashboardAnalyticsDto getDashboardAnalytics(Integer year, Long departmentId, Long leaveTypeId) {
        int filterYear = (year != null) ? year : LocalDate.now().getYear();
        LocalDate today = LocalDate.now();

        // 1. Employee Statistics
        List<Employee> allEmployees = employeeRepository.findAll();
        long totalEmployees = allEmployees.size();
        long activeEmployees = allEmployees.stream().filter(e -> e.getStatus() == EmployeeStatus.ACTIVE).count();
        long inactiveEmployees = allEmployees.stream().filter(e -> e.getStatus() == EmployeeStatus.INACTIVE).count();
        
        Set<Long> managerIds = allEmployees.stream()
                .map(Employee::getManager)
                .filter(Objects::nonNull)
                .map(Employee::getId)
                .collect(Collectors.toSet());
        long totalManagers = managerIds.size();

        long totalDepartments = departmentRepository.count();

        // 2. Retrieve Filtered Leave Requests
        List<LeaveRequest> allRequests = leaveRequestRepository.findAll();

        List<LeaveRequest> filteredRequests = allRequests.stream()
                .filter(r -> r.getStartDate().getYear() == filterYear || r.getEndDate().getYear() == filterYear)
                .filter(r -> departmentId == null || (r.getEmployee().getDepartment() != null && r.getEmployee().getDepartment().getId().equals(departmentId)))
                .filter(r -> leaveTypeId == null || r.getLeaveType().getId().equals(leaveTypeId))
                .collect(Collectors.toList());

        long pending = filteredRequests.stream().filter(r -> r.getStatus() == LeaveRequestStatus.PENDING).count();
        long approved = filteredRequests.stream().filter(r -> r.getStatus() == LeaveRequestStatus.APPROVED).count();
        long rejected = filteredRequests.stream().filter(r -> r.getStatus() == LeaveRequestStatus.REJECTED).count();
        long cancelled = filteredRequests.stream().filter(r -> r.getStatus() == LeaveRequestStatus.CANCELLED).count();

        long currentlyOnLeave = filteredRequests.stream()
                .filter(r -> r.getStatus() == LeaveRequestStatus.APPROVED
                        && !r.getStartDate().isAfter(today)
                        && !r.getEndDate().isBefore(today))
                .count();

        // 3. Status Distribution Chart Map
        Map<String, Long> statusDistribution = new HashMap<>();
        statusDistribution.put("PENDING", pending);
        statusDistribution.put("APPROVED", approved);
        statusDistribution.put("REJECTED", rejected);
        statusDistribution.put("CANCELLED", cancelled);

        // 4. Leave Usage by Department
        List<Department> departments = departmentRepository.findAll();
        List<AdminDashboardAnalyticsDto.DepartmentUsageDto> departmentUsage = departments.stream()
                .map(d -> {
                    double totalDays = filteredRequests.stream()
                            .filter(r -> r.getStatus() == LeaveRequestStatus.APPROVED
                                    && r.getEmployee().getDepartment() != null
                                    && r.getEmployee().getDepartment().getId().equals(d.getId()))
                            .mapToDouble(LeaveRequest::getNumberOfDays)
                            .sum();

                    long empCount = allEmployees.stream()
                            .filter(e -> e.getDepartment() != null && e.getDepartment().getId().equals(d.getId()))
                            .count();

                    return AdminDashboardAnalyticsDto.DepartmentUsageDto.builder()
                            .departmentName(d.getName())
                            .totalDays(totalDays)
                            .employeeCount(empCount)
                            .build();
                })
                .collect(Collectors.toList());

        // 5. Leave Usage by Leave Type
        List<LeaveType> leaveTypes = leaveTypeRepository.findAll();
        List<AdminDashboardAnalyticsDto.LeaveTypeUsageDto> leaveTypeUsage = leaveTypes.stream()
                .map(lt -> {
                    double totalDays = filteredRequests.stream()
                            .filter(r -> r.getStatus() == LeaveRequestStatus.APPROVED && r.getLeaveType().getId().equals(lt.getId()))
                            .mapToDouble(LeaveRequest::getNumberOfDays)
                            .sum();

                    long reqCount = filteredRequests.stream()
                            .filter(r -> r.getLeaveType().getId().equals(lt.getId()))
                            .count();

                    return AdminDashboardAnalyticsDto.LeaveTypeUsageDto.builder()
                            .leaveTypeName(lt.getName())
                            .totalDays(totalDays)
                            .requestCount(reqCount)
                            .build();
                })
                .collect(Collectors.toList());

        // 6. Monthly Leave Trend (1 to 12)
        List<AdminDashboardAnalyticsDto.MonthlyTrendDto> monthlyTrend = new ArrayList<>();
        for (int m = 1; m <= 12; m++) {
            final int monthVal = m;
            String monthName = Month.of(m).getDisplayName(TextStyle.SHORT, Locale.ENGLISH);

            long appCount = filteredRequests.stream()
                    .filter(r -> r.getStartDate().getMonthValue() == monthVal)
                    .count();

            double approvedDays = filteredRequests.stream()
                    .filter(r -> r.getStatus() == LeaveRequestStatus.APPROVED && r.getStartDate().getMonthValue() == monthVal)
                    .mapToDouble(LeaveRequest::getNumberOfDays)
                    .sum();

            monthlyTrend.add(AdminDashboardAnalyticsDto.MonthlyTrendDto.builder()
                    .month(m)
                    .monthName(monthName)
                    .applicationCount(appCount)
                    .approvedDays(approvedDays)
                    .build());
        }

        return AdminDashboardAnalyticsDto.builder()
                .totalEmployees(totalEmployees)
                .activeEmployees(activeEmployees)
                .inactiveEmployees(inactiveEmployees)
                .totalManagers(totalManagers)
                .totalDepartments(totalDepartments)
                .pendingRequests(pending)
                .approvedRequests(approved)
                .rejectedRequests(rejected)
                .cancelledRequests(cancelled)
                .currentlyOnLeaveCount(currentlyOnLeave)
                .statusDistribution(statusDistribution)
                .departmentUsage(departmentUsage)
                .leaveTypeUsage(leaveTypeUsage)
                .monthlyTrend(monthlyTrend)
                .build();
    }
}
