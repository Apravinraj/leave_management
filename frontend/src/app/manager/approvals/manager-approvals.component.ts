import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { LeaveRequestDto, LeaveService } from '../../services/leave.service';
import { ToastService } from '../../services/toast.service';
import { PageHeaderComponent, Breadcrumb } from '../../shared/components/page-header/page-header.component';
import { BadgeComponent } from '../../shared/components/badge/badge.component';
import { LoadingStateComponent } from '../../shared/components/loading-state/loading-state.component';
import { EmptyStateComponent } from '../../shared/components/empty-state/empty-state.component';
import { PaginationComponent } from '../../shared/components/pagination/pagination.component';
import { ModalComponent } from '../../shared/components/modal/modal.component';
import { ConfirmDialogComponent } from '../../shared/components/confirm-dialog/confirm-dialog.component';

@Component({
  selector: 'app-manager-approvals',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterModule,
    PageHeaderComponent,
    BadgeComponent,
    LoadingStateComponent,
    EmptyStateComponent,
    PaginationComponent,
    ModalComponent,
    ConfirmDialogComponent
  ],
  templateUrl: './manager-approvals.component.html',
  styleUrls: ['./manager-approvals.component.scss']
})
export class ManagerApprovalsComponent implements OnInit {
  requests: LeaveRequestDto[] = [];
  filteredRequests: LeaveRequestDto[] = [];
  loading = true;

  activeTab: 'PENDING' | 'ALL' = 'PENDING';
  searchTerm = '';

  currentPage = 1;
  pageSize = 8;

  // View Details Modal
  selectedRequestDetails: LeaveRequestDto | null = null;
  showDetailsModal = false;

  // Approve State
  requestToApprove: LeaveRequestDto | null = null;
  showApproveConfirmModal = false;
  approving = false;

  // Reject State
  requestToReject: LeaveRequestDto | null = null;
  showRejectModal = false;
  rejectionReasonInput = '';
  rejecting = false;
  rejectionReasonError = '';

  breadcrumbs: Breadcrumb[] = [
    { label: 'Dashboard', route: '/dashboard' },
    { label: 'Manager Portal', route: '/manager' },
    { label: 'Pending Approvals' }
  ];

  constructor(
    private leaveService: LeaveService,
    private toastService: ToastService
  ) {}

  ngOnInit(): void {
    this.loadTeamRequests();
  }

  loadTeamRequests(): void {
    this.loading = true;
    this.leaveService.getTeamLeaveHistory().subscribe({
      next: (data) => {
        this.requests = data.sort((a, b) => new Date(b.appliedAt).getTime() - new Date(a.appliedAt).getTime());
        this.applyFilter();
        this.loading = false;
      },
      error: (err) => {
        this.loading = false;
        this.toastService.showError('Error Loading Approvals', err.error?.message || 'Unable to fetch team leave requests.');
      }
    });
  }

  applyFilter(): void {
    this.currentPage = 1;

    this.filteredRequests = this.requests.filter(r => {
      if (this.activeTab === 'PENDING' && r.status !== 'PENDING') {
        return false;
      }

      if (this.searchTerm.trim()) {
        const query = this.searchTerm.toLowerCase().trim();
        const matchesName = r.employeeName.toLowerCase().includes(query);
        const matchesCode = r.employeeCode.toLowerCase().includes(query);
        const matchesType = r.leaveTypeName.toLowerCase().includes(query);
        const matchesReason = r.reason.toLowerCase().includes(query);
        return matchesName || matchesCode || matchesType || matchesReason;
      }

      return true;
    });
  }

  get paginatedRequests(): LeaveRequestDto[] {
    const start = (this.currentPage - 1) * this.pageSize;
    return this.filteredRequests.slice(start, start + this.pageSize);
  }

  onPageChange(page: number): void {
    this.currentPage = page;
  }

  // Action 1: View Details Modal
  openDetailsModal(r: LeaveRequestDto): void {
    this.selectedRequestDetails = r;
    this.showDetailsModal = true;
  }

  closeDetailsModal(): void {
    this.showDetailsModal = false;
    this.selectedRequestDetails = null;
  }

  // Action 2: Approve Request Flow
  openApproveModal(r: LeaveRequestDto): void {
    if (r.status !== 'PENDING') {
      this.toastService.showWarning('Invalid Action', 'Only PENDING requests can be approved.');
      return;
    }
    this.requestToApprove = r;
    this.showApproveConfirmModal = true;
  }

  confirmApprove(): void {
    if (!this.requestToApprove || this.approving) return;

    this.approving = true;
    const reqId = this.requestToApprove.id;

    this.leaveService.approveLeaveRequest(reqId).subscribe({
      next: (updated) => {
        this.approving = false;
        this.showApproveConfirmModal = false;
        this.requestToApprove = null;

        this.updateLocalRequest(updated);
        this.toastService.showSuccess(
          'Leave Request Approved',
          `Leave application #${reqId} for ${updated.employeeName} (${updated.numberOfDays}d) has been APPROVED.`
        );
      },
      error: (err) => {
        this.approving = false;
        this.showApproveConfirmModal = false;
        this.toastService.showError('Approval Failed', err.error?.message || 'Failed to approve leave request.');
      }
    });
  }

  cancelApproveModal(): void {
    this.showApproveConfirmModal = false;
    this.requestToApprove = null;
  }

  // Action 3: Reject Request Flow (Mandatory Rejection Reason)
  openRejectModal(r: LeaveRequestDto): void {
    if (r.status !== 'PENDING') {
      this.toastService.showWarning('Invalid Action', 'Only PENDING requests can be rejected.');
      return;
    }
    this.requestToReject = r;
    this.rejectionReasonInput = '';
    this.rejectionReasonError = '';
    this.showRejectModal = true;
  }

  submitReject(): void {
    if (!this.rejectionReasonInput.trim()) {
      this.rejectionReasonError = 'Rejection reason is mandatory.';
      return;
    }
    if (this.rejectionReasonInput.trim().length < 3) {
      this.rejectionReasonError = 'Rejection reason must be at least 3 characters.';
      return;
    }

    if (!this.requestToReject || this.rejecting) return;

    this.rejecting = true;
    const reqId = this.requestToReject.id;

    this.leaveService.rejectLeaveRequest(reqId, this.rejectionReasonInput.trim()).subscribe({
      next: (updated) => {
        this.rejecting = false;
        this.showRejectModal = false;
        this.requestToReject = null;

        this.updateLocalRequest(updated);
        this.toastService.showSuccess(
          'Leave Request Rejected',
          `Leave application #${reqId} for ${updated.employeeName} has been REJECTED.`
        );
      },
      error: (err) => {
        this.rejecting = false;
        this.toastService.showError('Rejection Failed', err.error?.message || 'Failed to reject leave request.');
      }
    });
  }

  closeRejectModal(): void {
    this.showRejectModal = false;
    this.requestToReject = null;
    this.rejectionReasonInput = '';
    this.rejectionReasonError = '';
  }

  private updateLocalRequest(updated: LeaveRequestDto): void {
    const idx = this.requests.findIndex(r => r.id === updated.id);
    if (idx !== -1) {
      this.requests[idx] = updated;
    }
    this.applyFilter();
  }

  getBadgeType(status: string): 'amber' | 'emerald' | 'danger' | 'purple' | 'secondary' {
    switch (status) {
      case 'PENDING': return 'amber';
      case 'APPROVED': return 'emerald';
      case 'REJECTED': return 'danger';
      case 'CANCELLED': return 'secondary';
      default: return 'purple';
    }
  }
}
