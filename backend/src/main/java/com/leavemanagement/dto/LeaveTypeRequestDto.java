package com.leavemanagement.dto;

import com.leavemanagement.entity.LeaveTypeStatus;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class LeaveTypeRequestDto {

    @NotBlank(message = "Leave type name is required")
    @Size(min = 2, max = 100, message = "Leave type name must be between 2 and 100 characters")
    private String name;

    @Size(max = 500, message = "Description cannot exceed 500 characters")
    private String description;

    @NotNull(message = "Annual allocation is required")
    @Min(value = 0, message = "Annual allocation cannot be negative")
    private Double annualAllocation;

    @NotNull(message = "Carry forward setting is required")
    private Boolean carryForwardAllowed;

    @Min(value = 0, message = "Max carry forward days cannot be negative")
    private Integer maxCarryForwardDays;

    @NotNull(message = "Status is required")
    private LeaveTypeStatus status;

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public Double getAnnualAllocation() { return annualAllocation; }
    public void setAnnualAllocation(Double annualAllocation) { this.annualAllocation = annualAllocation; }

    public Boolean getCarryForwardAllowed() { return carryForwardAllowed; }
    public void setCarryForwardAllowed(Boolean carryForwardAllowed) { this.carryForwardAllowed = carryForwardAllowed; }

    public Integer getMaxCarryForwardDays() { return maxCarryForwardDays; }
    public void setMaxCarryForwardDays(Integer maxCarryForwardDays) { this.maxCarryForwardDays = maxCarryForwardDays; }

    public LeaveTypeStatus getStatus() { return status; }
    public void setStatus(LeaveTypeStatus status) { this.status = status; }
}
