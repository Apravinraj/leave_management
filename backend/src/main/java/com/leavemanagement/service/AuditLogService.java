package com.leavemanagement.service;

import com.leavemanagement.dto.AuditLogResponseDto;
import com.leavemanagement.entity.User;

import java.util.List;

public interface AuditLogService {
    void logEvent(User user, String action, String entityType, Long entityId, String description);
    List<AuditLogResponseDto> getAllAuditLogs();
}
