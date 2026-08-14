package com.leavemanagement.service;

import com.leavemanagement.dto.*;

import java.util.List;

public interface LeaveService {
    List<LeaveTypeResponseDto> getActiveLeaveTypes();
    List<LeaveBalanceResponseDto> getEmployeeLeaveBalances(String username, Integer year);
    LeaveRequestResponseDto applyLeave(String username, CreateLeaveRequestDto request);
    List<LeaveRequestResponseDto> getMyLeaveRequests(String username);
    LeaveRequestResponseDto cancelLeaveRequest(String username, Long id);

    // Manager Service Interfaces
    ManagerDashboardStatsDto getManagerDashboardStats(String username);
    List<LeaveRequestResponseDto> getPendingTeamRequests(String username);
    List<LeaveRequestResponseDto> getTeamLeaveHistory(String username);
    LeaveRequestResponseDto approveLeaveRequest(String username, Long id);
    LeaveRequestResponseDto rejectLeaveRequest(String username, Long id, ReviewLeaveRequestDto dto);
}
