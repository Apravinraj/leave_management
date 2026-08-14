package com.leavemanagement.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ManagerDashboardStatsDto {
    private Long totalTeamMembers;
    private Long pendingRequestsCount;
    private Long approvedRequestsCount;
    private Long rejectedRequestsCount;
    private Long currentlyOnLeaveCount;
    private Long upcomingLeavesCount;

    public Long getTotalTeamMembers() { return totalTeamMembers; }
    public void setTotalTeamMembers(Long totalTeamMembers) { this.totalTeamMembers = totalTeamMembers; }

    public Long getPendingRequestsCount() { return pendingRequestsCount; }
    public void setPendingRequestsCount(Long pendingRequestsCount) { this.pendingRequestsCount = pendingRequestsCount; }

    public Long getApprovedRequestsCount() { return approvedRequestsCount; }
    public void setApprovedRequestsCount(Long approvedRequestsCount) { this.approvedRequestsCount = approvedRequestsCount; }

    public Long getRejectedRequestsCount() { return rejectedRequestsCount; }
    public void setRejectedRequestsCount(Long rejectedRequestsCount) { this.rejectedRequestsCount = rejectedRequestsCount; }

    public Long getCurrentlyOnLeaveCount() { return currentlyOnLeaveCount; }
    public void setCurrentlyOnLeaveCount(Long currentlyOnLeaveCount) { this.currentlyOnLeaveCount = currentlyOnLeaveCount; }

    public Long getUpcomingLeavesCount() { return upcomingLeavesCount; }
    public void setUpcomingLeavesCount(Long upcomingLeavesCount) { this.upcomingLeavesCount = upcomingLeavesCount; }
}
