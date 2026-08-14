package com.leavemanagement.service.impl;

import com.leavemanagement.dto.AuditLogResponseDto;
import com.leavemanagement.entity.AuditLog;
import com.leavemanagement.entity.Employee;
import com.leavemanagement.entity.User;
import com.leavemanagement.repository.AuditLogRepository;
import com.leavemanagement.repository.EmployeeRepository;
import com.leavemanagement.service.AuditLogService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AuditLogServiceImpl implements AuditLogService {

    private final AuditLogRepository auditLogRepository;
    private final EmployeeRepository employeeRepository;

    @Override
    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public void logEvent(User user, String action, String entityType, Long entityId, String description) {
        try {
            auditLogRepository.save(AuditLog.builder()
                    .user(user)
                    .action(action)
                    .entityType(entityType)
                    .entityId(entityId)
                    .description(description)
                    .build());
        } catch (Exception e) {
            System.err.println("Non-critical audit log save error: " + e.getMessage());
        }
    }

    @Override
    @Transactional(readOnly = true)
    public List<AuditLogResponseDto> getAllAuditLogs() {
        return auditLogRepository.findAll(Sort.by(Sort.Direction.DESC, "createdAt")).stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    private AuditLogResponseDto mapToDto(AuditLog log) {
        String username = log.getUser() != null ? log.getUser().getUsername() : "SYSTEM";
        String fullName = username;

        if (log.getUser() != null) {
            Employee emp = employeeRepository.findByUserId(log.getUser().getId()).orElse(null);
            if (emp != null) {
                fullName = emp.getFirstName() + " " + emp.getLastName();
            }
        }

        return AuditLogResponseDto.builder()
                .id(log.getId())
                .username(username)
                .userFullName(fullName)
                .action(log.getAction())
                .entityType(log.getEntityType())
                .entityId(log.getEntityId())
                .description(log.getDescription())
                .createdAt(log.getCreatedAt())
                .build();
    }
}
