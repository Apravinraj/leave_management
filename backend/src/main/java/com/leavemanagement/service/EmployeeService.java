package com.leavemanagement.service;

import com.leavemanagement.dto.EmployeeProfileResponseDto;
import com.leavemanagement.dto.UpdateEmployeeProfileRequest;

public interface EmployeeService {
    EmployeeProfileResponseDto getProfileByUsername(String username);
    EmployeeProfileResponseDto updateProfileByUsername(String username, UpdateEmployeeProfileRequest request);
}
