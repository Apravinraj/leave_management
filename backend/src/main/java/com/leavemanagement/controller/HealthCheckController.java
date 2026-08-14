package com.leavemanagement.controller;

import com.leavemanagement.dto.HealthStatusResponse;
import com.leavemanagement.service.HealthCheckService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/health")
@RequiredArgsConstructor
public class HealthCheckController {

    private final HealthCheckService healthCheckService;

    @GetMapping
    public ResponseEntity<HealthStatusResponse> getHealth() {
        return ResponseEntity.ok(healthCheckService.getHealthStatus());
    }
}
