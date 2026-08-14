package com.leavemanagement.service.impl;

import com.leavemanagement.dto.*;
import com.leavemanagement.entity.*;
import com.leavemanagement.exception.ResourceNotFoundException;
import com.leavemanagement.repository.*;
import com.leavemanagement.service.AdminMasterDataService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AdminMasterDataServiceImpl implements AdminMasterDataService {

    private final DepartmentRepository departmentRepository;
    private final LeaveTypeRepository leaveTypeRepository;
    private final LeaveRequestRepository leaveRequestRepository;

    @Override
    @Transactional(readOnly = true)
    public List<DepartmentDto> getAllDepartments() {
        return departmentRepository.findAll().stream()
                .map(this::mapToDepartmentDto)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional
    public DepartmentDto createDepartment(DepartmentRequestDto request) {
        if (departmentRepository.existsByName(request.getName().trim())) {
            throw new IllegalArgumentException("Department with name '" + request.getName() + "' already exists.");
        }

        Department department = departmentRepository.save(Department.builder()
                .name(request.getName().trim())
                .description(request.getDescription() != null ? request.getDescription().trim() : null)
                .status(request.getStatus())
                .build());

        return mapToDepartmentDto(department);
    }

    @Override
    @Transactional
    public DepartmentDto updateDepartment(Long id, DepartmentRequestDto request) {
        Department department = departmentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Department", "id", id));

        if (!department.getName().equalsIgnoreCase(request.getName().trim())
                && departmentRepository.existsByName(request.getName().trim())) {
            throw new IllegalArgumentException("Department with name '" + request.getName() + "' already exists.");
        }

        department.setName(request.getName().trim());
        department.setDescription(request.getDescription() != null ? request.getDescription().trim() : null);
        department.setStatus(request.getStatus());

        Department updated = departmentRepository.save(department);
        return mapToDepartmentDto(updated);
    }

    @Override
    @Transactional
    public DepartmentDto toggleDepartmentStatus(Long id) {
        Department department = departmentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Department", "id", id));

        DepartmentStatus newStatus = (department.getStatus() == DepartmentStatus.ACTIVE)
                ? DepartmentStatus.INACTIVE
                : DepartmentStatus.ACTIVE;

        department.setStatus(newStatus);
        Department updated = departmentRepository.save(department);
        return mapToDepartmentDto(updated);
    }

    @Override
    @Transactional(readOnly = true)
    public List<LeaveTypeResponseDto> getAllLeaveTypes() {
        return leaveTypeRepository.findAll().stream()
                .map(this::mapToLeaveTypeDto)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional
    public LeaveTypeResponseDto createLeaveType(LeaveTypeRequestDto request) {
        if (leaveTypeRepository.existsByName(request.getName().trim())) {
            throw new IllegalArgumentException("Leave type with name '" + request.getName() + "' already exists.");
        }

        boolean carryAllowed = Boolean.TRUE.equals(request.getCarryForwardAllowed());
        int maxCarry = carryAllowed && request.getMaxCarryForwardDays() != null ? request.getMaxCarryForwardDays() : 0;

        LeaveType leaveType = leaveTypeRepository.save(LeaveType.builder()
                .name(request.getName().trim())
                .description(request.getDescription() != null ? request.getDescription().trim() : null)
                .annualAllocation(request.getAnnualAllocation())
                .carryForwardAllowed(carryAllowed)
                .maxCarryForwardDays(maxCarry)
                .status(request.getStatus())
                .build());

        return mapToLeaveTypeDto(leaveType);
    }

    @Override
    @Transactional
    public LeaveTypeResponseDto updateLeaveType(Long id, LeaveTypeRequestDto request) {
        LeaveType leaveType = leaveTypeRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("LeaveType", "id", id));

        if (!leaveType.getName().equalsIgnoreCase(request.getName().trim())
                && leaveTypeRepository.existsByName(request.getName().trim())) {
            throw new IllegalArgumentException("Leave type with name '" + request.getName() + "' already exists.");
        }

        boolean carryAllowed = Boolean.TRUE.equals(request.getCarryForwardAllowed());
        int maxCarry = carryAllowed && request.getMaxCarryForwardDays() != null ? request.getMaxCarryForwardDays() : 0;

        leaveType.setName(request.getName().trim());
        leaveType.setDescription(request.getDescription() != null ? request.getDescription().trim() : null);
        leaveType.setAnnualAllocation(request.getAnnualAllocation());
        leaveType.setCarryForwardAllowed(carryAllowed);
        leaveType.setMaxCarryForwardDays(maxCarry);
        leaveType.setStatus(request.getStatus());

        LeaveType updated = leaveTypeRepository.save(leaveType);
        return mapToLeaveTypeDto(updated);
    }

    @Override
    @Transactional
    public LeaveTypeResponseDto toggleLeaveTypeStatus(Long id) {
        LeaveType leaveType = leaveTypeRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("LeaveType", "id", id));

        LeaveTypeStatus newStatus = (leaveType.getStatus() == LeaveTypeStatus.ACTIVE)
                ? LeaveTypeStatus.INACTIVE
                : LeaveTypeStatus.ACTIVE;

        leaveType.setStatus(newStatus);
        LeaveType updated = leaveTypeRepository.save(leaveType);
        return mapToLeaveTypeDto(updated);
    }

    private DepartmentDto mapToDepartmentDto(Department d) {
        return DepartmentDto.builder()
                .id(d.getId())
                .name(d.getName())
                .description(d.getDescription())
                .status(d.getStatus())
                .build();
    }

    private LeaveTypeResponseDto mapToLeaveTypeDto(LeaveType lt) {
        return LeaveTypeResponseDto.builder()
                .id(lt.getId())
                .name(lt.getName())
                .description(lt.getDescription())
                .annualAllocation(lt.getAnnualAllocation())
                .carryForwardAllowed(lt.getCarryForwardAllowed())
                .maxCarryForwardDays(lt.getMaxCarryForwardDays())
                .status(lt.getStatus())
                .build();
    }
}
