package com.leavemanagement.controller;

import com.leavemanagement.dto.AdminDashboardAnalyticsDto;
import com.leavemanagement.service.AdminDashboardService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/admin/dashboard")
@RequiredArgsConstructor
@PreAuthorize("hasRole('ADMIN')")
public class AdminDashboardController {

    private final AdminDashboardService adminDashboardService;

    @GetMapping("/stats")
    public ResponseEntity<AdminDashboardAnalyticsDto> getDashboardStats(
            @RequestParam(required = false) Integer year,
            @RequestParam(required = false) Long departmentId,
            @RequestParam(required = false) Long leaveTypeId) {

        AdminDashboardAnalyticsDto stats = adminDashboardService.getDashboardAnalytics(year, departmentId, leaveTypeId);
        return ResponseEntity.ok(stats);
    }
}
