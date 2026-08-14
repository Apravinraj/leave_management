package com.leavemanagement.service.impl;

import com.leavemanagement.dto.HealthStatusResponse;
import com.leavemanagement.service.HealthCheckService;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;

@Service
public class HealthCheckServiceImpl implements HealthCheckService {

    @Override
    public HealthStatusResponse getHealthStatus() {
        return HealthStatusResponse.builder()
                .status("UP")
                .message("Employee Leave Management System API is running smoothly.")
                .timestamp(LocalDateTime.now())
                .version("1.0.0")
                .build();
    }
}
