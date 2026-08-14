package com.leavemanagement.controller;

import com.leavemanagement.dto.*;
import com.leavemanagement.service.AdminMasterDataService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/admin/master-data")
@RequiredArgsConstructor
@PreAuthorize("hasRole('ADMIN')")
public class AdminMasterDataController {

    private final AdminMasterDataService masterDataService;

    // DEPARTMENTS
    @GetMapping("/departments")
    public ResponseEntity<List<DepartmentDto>> getAllDepartments() {
        return ResponseEntity.ok(masterDataService.getAllDepartments());
    }

    @PostMapping("/departments")
    public ResponseEntity<DepartmentDto> createDepartment(@Valid @RequestBody DepartmentRequestDto request) {
        DepartmentDto created = masterDataService.createDepartment(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @PutMapping("/departments/{id}")
    public ResponseEntity<DepartmentDto> updateDepartment(
            @PathVariable Long id,
            @Valid @RequestBody DepartmentRequestDto request) {

        DepartmentDto updated = masterDataService.updateDepartment(id, request);
        return ResponseEntity.ok(updated);
    }

    @PutMapping("/departments/{id}/status")
    public ResponseEntity<DepartmentDto> toggleDepartmentStatus(@PathVariable Long id) {
        DepartmentDto updated = masterDataService.toggleDepartmentStatus(id);
        return ResponseEntity.ok(updated);
    }

    // LEAVE TYPES
    @GetMapping("/leave-types")
    public ResponseEntity<List<LeaveTypeResponseDto>> getAllLeaveTypes() {
        return ResponseEntity.ok(masterDataService.getAllLeaveTypes());
    }

    @PostMapping("/leave-types")
    public ResponseEntity<LeaveTypeResponseDto> createLeaveType(@Valid @RequestBody LeaveTypeRequestDto request) {
        LeaveTypeResponseDto created = masterDataService.createLeaveType(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @PutMapping("/leave-types/{id}")
    public ResponseEntity<LeaveTypeResponseDto> updateLeaveType(
            @PathVariable Long id,
            @Valid @RequestBody LeaveTypeRequestDto request) {

        LeaveTypeResponseDto updated = masterDataService.updateLeaveType(id, request);
        return ResponseEntity.ok(updated);
    }

    @PutMapping("/leave-types/{id}/status")
    public ResponseEntity<LeaveTypeResponseDto> toggleLeaveTypeStatus(@PathVariable Long id) {
        LeaveTypeResponseDto updated = masterDataService.toggleLeaveTypeStatus(id);
        return ResponseEntity.ok(updated);
    }
}
