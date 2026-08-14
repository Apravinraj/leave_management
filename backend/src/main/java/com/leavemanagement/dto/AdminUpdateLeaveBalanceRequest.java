package com.leavemanagement.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AdminUpdateLeaveBalanceRequest {

    @NotNull(message = "Leave balance ID is required")
    private Long leaveBalanceId;

    @NotNull(message = "Allocated days is required")
    @Min(value = 0, message = "Allocated days cannot be negative")
    private Double allocatedDays;

    public Long getLeaveBalanceId() { return leaveBalanceId; }
    public void setLeaveBalanceId(Long leaveBalanceId) { this.leaveBalanceId = leaveBalanceId; }

    public Double getAllocatedDays() { return allocatedDays; }
    public void setAllocatedDays(Double allocatedDays) { this.allocatedDays = allocatedDays; }
}
