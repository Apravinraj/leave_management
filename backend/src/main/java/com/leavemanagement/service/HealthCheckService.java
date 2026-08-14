package com.leavemanagement.service;

import com.leavemanagement.dto.HealthStatusResponse;

public interface HealthCheckService {
    HealthStatusResponse getHealthStatus();
}
