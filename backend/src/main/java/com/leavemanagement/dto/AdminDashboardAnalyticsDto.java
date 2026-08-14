package com.leavemanagement.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;
import java.util.Map;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AdminDashboardAnalyticsDto {

    // Employee Metrics
    private long totalEmployees;
    private long activeEmployees;
    private long inactiveEmployees;
    private long totalManagers;
    private long totalDepartments;

    // Leave Request Metrics
    private long pendingRequests;
    private long approvedRequests;
    private long rejectedRequests;
    private long cancelledRequests;
    private long currentlyOnLeaveCount;

    // Visual Analytics Chart Data
    private Map<String, Long> statusDistribution;
    private List<DepartmentUsageDto> departmentUsage;
    private List<LeaveTypeUsageDto> leaveTypeUsage;
    private List<MonthlyTrendDto> monthlyTrend;

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class DepartmentUsageDto {
        private String departmentName;
        private double totalDays;
        private long employeeCount;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class LeaveTypeUsageDto {
        private String leaveTypeName;
        private double totalDays;
        private long requestCount;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class MonthlyTrendDto {
        private int month;
        private String monthName;
        private long applicationCount;
        private double approvedDays;
    }
}
