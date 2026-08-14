package com.leavemanagement.controller;

import com.leavemanagement.dto.*;
import com.leavemanagement.service.LeaveService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/leaves")
@RequiredArgsConstructor
public class LeaveController {

    private final LeaveService leaveService;

    @GetMapping("/types")
    @PreAuthorize("hasAnyRole('EMPLOYEE', 'MANAGER', 'ADMIN')")
    public ResponseEntity<List<LeaveTypeResponseDto>> getLeaveTypes() {
        List<LeaveTypeResponseDto> types = leaveService.getActiveLeaveTypes();
        return ResponseEntity.ok(types);
    }

    @GetMapping({"/balances", "/balance"})
    @PreAuthorize("hasAnyRole('EMPLOYEE', 'MANAGER', 'ADMIN')")
    public ResponseEntity<List<LeaveBalanceResponseDto>> getLeaveBalances(
            Authentication authentication,
            @RequestParam(required = false) Integer year) {

        List<LeaveBalanceResponseDto> balances = leaveService.getEmployeeLeaveBalances(authentication.getName(), year);
        return ResponseEntity.ok(balances);
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('EMPLOYEE', 'MANAGER', 'ADMIN')")
    public ResponseEntity<LeaveRequestResponseDto> applyLeave(
            Authentication authentication,
            @Valid @RequestBody CreateLeaveRequestDto request) {

        LeaveRequestResponseDto response = leaveService.applyLeave(authentication.getName(), request);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @GetMapping("/my-requests")
    @PreAuthorize("hasAnyRole('EMPLOYEE', 'MANAGER', 'ADMIN')")
    public ResponseEntity<List<LeaveRequestResponseDto>> getMyLeaveRequests(Authentication authentication) {
        List<LeaveRequestResponseDto> requests = leaveService.getMyLeaveRequests(authentication.getName());
        return ResponseEntity.ok(requests);
    }

    @PutMapping("/{id}/cancel")
    @PreAuthorize("hasAnyRole('EMPLOYEE', 'MANAGER', 'ADMIN')")
    public ResponseEntity<LeaveRequestResponseDto> cancelLeaveRequest(
            Authentication authentication,
            @PathVariable Long id) {

        LeaveRequestResponseDto cancelledRequest = leaveService.cancelLeaveRequest(authentication.getName(), id);
        return ResponseEntity.ok(cancelledRequest);
    }

    // =========================================================================
    // MANAGER & ADMIN ENDPOINTS
    // =========================================================================

    @GetMapping("/manager/stats")
    @PreAuthorize("hasAnyRole('MANAGER', 'ADMIN')")
    public ResponseEntity<ManagerDashboardStatsDto> getManagerStats(Authentication authentication) {
        ManagerDashboardStatsDto stats = leaveService.getManagerDashboardStats(authentication.getName());
        return ResponseEntity.ok(stats);
    }

    @GetMapping("/manager/pending")
    @PreAuthorize("hasAnyRole('MANAGER', 'ADMIN')")
    public ResponseEntity<List<LeaveRequestResponseDto>> getPendingTeamRequests(Authentication authentication) {
        List<LeaveRequestResponseDto> pending = leaveService.getPendingTeamRequests(authentication.getName());
        return ResponseEntity.ok(pending);
    }

    @GetMapping("/manager/team-history")
    @PreAuthorize("hasAnyRole('MANAGER', 'ADMIN')")
    public ResponseEntity<List<LeaveRequestResponseDto>> getTeamLeaveHistory(Authentication authentication) {
        List<LeaveRequestResponseDto> history = leaveService.getTeamLeaveHistory(authentication.getName());
        return ResponseEntity.ok(history);
    }

    @PutMapping("/{id}/approve")
    @PreAuthorize("hasAnyRole('MANAGER', 'ADMIN')")
    public ResponseEntity<LeaveRequestResponseDto> approveLeaveRequest(
            Authentication authentication,
            @PathVariable Long id) {

        LeaveRequestResponseDto approved = leaveService.approveLeaveRequest(authentication.getName(), id);
        return ResponseEntity.ok(approved);
    }

    @PutMapping("/{id}/reject")
    @PreAuthorize("hasAnyRole('MANAGER', 'ADMIN')")
    public ResponseEntity<LeaveRequestResponseDto> rejectLeaveRequest(
            Authentication authentication,
            @PathVariable Long id,
            @Valid @RequestBody ReviewLeaveRequestDto dto) {

        LeaveRequestResponseDto rejected = leaveService.rejectLeaveRequest(authentication.getName(), id, dto);
        return ResponseEntity.ok(rejected);
    }
}
