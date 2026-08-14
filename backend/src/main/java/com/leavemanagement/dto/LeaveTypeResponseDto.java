package com.leavemanagement.dto;

import com.leavemanagement.entity.LeaveTypeStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class LeaveTypeResponseDto {
    private Long id;
    private String name;
    private String description;
    private Double annualAllocation;
    private Boolean carryForwardAllowed;
    private Integer maxCarryForwardDays;
    private LeaveTypeStatus status;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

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
