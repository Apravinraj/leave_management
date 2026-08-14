package com.leavemanagement.service;

import com.leavemanagement.dto.*;

import java.util.List;

public interface AdminMasterDataService {
    List<DepartmentDto> getAllDepartments();
    DepartmentDto createDepartment(DepartmentRequestDto request);
    DepartmentDto updateDepartment(Long id, DepartmentRequestDto request);
    DepartmentDto toggleDepartmentStatus(Long id);

    List<LeaveTypeResponseDto> getAllLeaveTypes();
    LeaveTypeResponseDto createLeaveType(LeaveTypeRequestDto request);
    LeaveTypeResponseDto updateLeaveType(Long id, LeaveTypeRequestDto request);
    LeaveTypeResponseDto toggleLeaveTypeStatus(Long id);
}
