package com.leavemanagement.controller;

import com.leavemanagement.dto.*;
import com.leavemanagement.service.AdminEmployeeService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/admin/employees")
@RequiredArgsConstructor
@PreAuthorize("hasRole('ADMIN')")
public class AdminController {

    private final AdminEmployeeService adminEmployeeService;

    @GetMapping
    public ResponseEntity<List<AdminEmployeeDetailDto>> getAllEmployees() {
        List<AdminEmployeeDetailDto> employees = adminEmployeeService.getAllEmployees();
        return ResponseEntity.ok(employees);
    }

    @GetMapping("/{id}")
    public ResponseEntity<AdminEmployeeDetailDto> getEmployeeDetail(@PathVariable Long id) {
        AdminEmployeeDetailDto employee = adminEmployeeService.getEmployeeDetail(id);
        return ResponseEntity.ok(employee);
    }

    @PostMapping
    public ResponseEntity<AdminEmployeeDetailDto> createEmployee(@Valid @RequestBody AdminCreateEmployeeRequest request) {
        AdminEmployeeDetailDto created = adminEmployeeService.createEmployee(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @PutMapping("/{id}")
    public ResponseEntity<AdminEmployeeDetailDto> updateEmployee(
            @PathVariable Long id,
            @Valid @RequestBody AdminUpdateEmployeeRequest request) {

        AdminEmployeeDetailDto updated = adminEmployeeService.updateEmployee(id, request);
        return ResponseEntity.ok(updated);
    }

    @PutMapping("/{id}/status")
    public ResponseEntity<AdminEmployeeDetailDto> toggleEmployeeStatus(@PathVariable Long id) {
        AdminEmployeeDetailDto updated = adminEmployeeService.toggleEmployeeStatus(id);
        return ResponseEntity.ok(updated);
    }

    @PutMapping("/{id}/leave-balances")
    public ResponseEntity<AdminEmployeeDetailDto> updateLeaveBalance(
            @PathVariable Long id,
            @Valid @RequestBody AdminUpdateLeaveBalanceRequest request) {

        AdminEmployeeDetailDto updated = adminEmployeeService.updateEmployeeLeaveBalance(id, request);
        return ResponseEntity.ok(updated);
    }

    @GetMapping("/meta/departments")
    public ResponseEntity<List<DepartmentDto>> getDepartments() {
        List<DepartmentDto> departments = adminEmployeeService.getDepartments();
        return ResponseEntity.ok(departments);
    }

    @GetMapping("/meta/managers")
    public ResponseEntity<List<ManagerOptionDto>> getManagers() {
        List<ManagerOptionDto> managers = adminEmployeeService.getManagers();
        return ResponseEntity.ok(managers);
    }
}
