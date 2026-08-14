package com.leavemanagement.controller;

import com.leavemanagement.dto.EmployeeProfileResponseDto;
import com.leavemanagement.dto.UpdateEmployeeProfileRequest;
import com.leavemanagement.service.EmployeeService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/employees")
@RequiredArgsConstructor
public class EmployeeController {

    private final EmployeeService employeeService;

    @GetMapping("/me/profile")
    @PreAuthorize("hasAnyRole('EMPLOYEE', 'MANAGER', 'ADMIN')")
    public ResponseEntity<EmployeeProfileResponseDto> getMyProfile(Authentication authentication) {
        EmployeeProfileResponseDto profile = employeeService.getProfileByUsername(authentication.getName());
        return ResponseEntity.ok(profile);
    }

    @PutMapping("/me/profile")
    @PreAuthorize("hasAnyRole('EMPLOYEE', 'MANAGER', 'ADMIN')")
    public ResponseEntity<EmployeeProfileResponseDto> updateMyProfile(
            Authentication authentication,
            @Valid @RequestBody UpdateEmployeeProfileRequest request) {

        EmployeeProfileResponseDto updatedProfile = employeeService.updateProfileByUsername(authentication.getName(), request);
        return ResponseEntity.ok(updatedProfile);
    }
}
