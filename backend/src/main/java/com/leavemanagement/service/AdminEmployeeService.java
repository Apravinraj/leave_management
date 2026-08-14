package com.leavemanagement.service;

import com.leavemanagement.dto.*;

import java.util.List;

public interface AdminEmployeeService {
    List<AdminEmployeeDetailDto> getAllEmployees();
    AdminEmployeeDetailDto getEmployeeDetail(Long id);
    AdminEmployeeDetailDto createEmployee(AdminCreateEmployeeRequest request);
    AdminEmployeeDetailDto updateEmployee(Long id, AdminUpdateEmployeeRequest request);
    AdminEmployeeDetailDto toggleEmployeeStatus(Long id);
    AdminEmployeeDetailDto updateEmployeeLeaveBalance(Long id, AdminUpdateLeaveBalanceRequest request);
    List<DepartmentDto> getDepartments();
    List<ManagerOptionDto> getManagers();
}
