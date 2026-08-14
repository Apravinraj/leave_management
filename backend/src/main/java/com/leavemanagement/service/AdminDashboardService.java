package com.leavemanagement.service;

import com.leavemanagement.dto.AdminDashboardAnalyticsDto;

public interface AdminDashboardService {
    AdminDashboardAnalyticsDto getDashboardAnalytics(Integer year, Long departmentId, Long leaveTypeId);
}
