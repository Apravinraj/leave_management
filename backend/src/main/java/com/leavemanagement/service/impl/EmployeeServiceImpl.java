package com.leavemanagement.service.impl;

import com.leavemanagement.dto.EmployeeProfileResponseDto;
import com.leavemanagement.dto.UpdateEmployeeProfileRequest;
import com.leavemanagement.entity.Employee;
import com.leavemanagement.entity.User;
import com.leavemanagement.exception.ResourceNotFoundException;
import com.leavemanagement.repository.EmployeeRepository;
import com.leavemanagement.repository.UserRepository;
import com.leavemanagement.service.EmployeeService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class EmployeeServiceImpl implements EmployeeService {

    private final EmployeeRepository employeeRepository;
    private final UserRepository userRepository;

    @Override
    @Transactional(readOnly = true)
    public EmployeeProfileResponseDto getProfileByUsername(String username) {
        User user = userRepository.findByUsername(username)
                .or(() -> userRepository.findByEmail(username))
                .orElseThrow(() -> new ResourceNotFoundException("User", "username", username));

        Employee employee = employeeRepository.findByUserId(user.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Employee profile", "userId", user.getId()));

        return mapToDto(employee, user);
    }

    @Override
    @Transactional
    public EmployeeProfileResponseDto updateProfileByUsername(String username, UpdateEmployeeProfileRequest request) {
        User user = userRepository.findByUsername(username)
                .or(() -> userRepository.findByEmail(username))
                .orElseThrow(() -> new ResourceNotFoundException("User", "username", username));

        Employee employee = employeeRepository.findByUserId(user.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Employee profile", "userId", user.getId()));

        // Update ONLY ALLOWED personal details
        employee.setFirstName(request.getFirstName().trim());
        employee.setLastName(request.getLastName().trim());
        employee.setPhone(request.getPhone() != null ? request.getPhone().trim() : null);
        employee.setDateOfBirth(request.getDateOfBirth());

        Employee updated = employeeRepository.save(employee);
        return mapToDto(updated, user);
    }

    private EmployeeProfileResponseDto mapToDto(Employee emp, User user) {
        EmployeeProfileResponseDto.EmployeeProfileResponseDtoBuilder builder = EmployeeProfileResponseDto.builder()
                .id(emp.getId())
                .employeeCode(emp.getEmployeeCode())
                .firstName(emp.getFirstName())
                .lastName(emp.getLastName())
                .fullName(emp.getFirstName() + " " + emp.getLastName())
                .email(emp.getEmail())
                .phone(emp.getPhone())
                .dateOfBirth(emp.getDateOfBirth())
                .joiningDate(emp.getJoiningDate())
                .designation(emp.getDesignation())
                .role(user.getRole())
                .status(emp.getStatus())
                .createdAt(emp.getCreatedAt())
                .updatedAt(emp.getUpdatedAt());

        if (emp.getDepartment() != null) {
            builder.departmentId(emp.getDepartment().getId());
            builder.departmentName(emp.getDepartment().getName());
        }

        if (emp.getManager() != null) {
            builder.managerId(emp.getManager().getId());
            builder.managerName(emp.getManager().getFirstName() + " " + emp.getManager().getLastName());
        }

        return builder.build();
    }
}
