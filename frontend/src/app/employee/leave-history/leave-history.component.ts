import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { LeaveRequestDto, LeaveService, LeaveTypeDto } from '../../services/leave.service';
import { ToastService } from '../../services/toast.service';
import { PageHeaderComponent, Breadcrumb } from '../../shared/components/page-header/page-header.component';
import { BadgeComponent } from '../../shared/components/badge/badge.component';
import { LoadingStateComponent } from '../../shared/components/loading-state/loading-state.component';
import { EmptyStateComponent } from '../../shared/components/empty-state/empty-state.component';
import { PaginationComponent } from '../../shared/components/pagination/pagination.component';
import { ConfirmDialogComponent } from '../../shared/components/confirm-dialog/confirm-dialog.component';

@Component({
  selector: 'app-leave-history',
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
    ConfirmDialogComponent
  ],
  templateUrl: './leave-history.component.html',
  styleUrls: ['./leave-history.component.scss']
})
export class LeaveHistoryComponent implements OnInit {
  requests: LeaveRequestDto[] = [];
  filteredRequests: LeaveRequestDto[] = [];
  leaveTypes: LeaveTypeDto[] = [];
  loading = true;

  // Filters
  searchTerm = '';
  statusFilter = 'ALL';
  typeFilter = 'ALL';
  fromDate = '';
  toDate = '';

  // Pagination
  currentPage = 1;
  pageSize = 8;

  // Cancellation Modal State
  selectedRequestToCancel: LeaveRequestDto | null = null;
  showCancelModal = false;
  cancelling = false;

  breadcrumbs: Breadcrumb[] = [
    { label: 'Dashboard', route: '/dashboard' },
    { label: 'Employee Portal', route: '/employee' },
    { label: 'Leave History' }
  ];

  constructor(
    private leaveService: LeaveService,
    private toastService: ToastService
  ) {}

  ngOnInit(): void {
    this.loadLeaveTypes();
    this.loadHistory();
  }

  loadLeaveTypes(): void {
    this.leaveService.getLeaveTypes().subscribe({
      next: (types) => {
        this.leaveTypes = types;
      }
    });
  }

  loadHistory(): void {
    this.loading = true;
    this.leaveService.getMyLeaveRequests().subscribe({
      next: (data) => {
        this.requests = data.sort((a, b) => new Date(b.appliedAt).getTime() - new Date(a.appliedAt).getTime());
        this.applyFilters();
        this.loading = false;
      },
      error: () => {
        this.loading = false;
        this.toastService.showError('Error Loading History', 'Failed to retrieve your leave request history.');
      }
    });
  }

  applyFilters(): void {
    this.currentPage = 1;

    this.filteredRequests = this.requests.filter(r => {
      // 1. Status Filter
      if (this.statusFilter !== 'ALL' && r.status !== this.statusFilter) {
        return false;
      }

      // 2. Leave Type Filter
      if (this.typeFilter !== 'ALL' && r.leaveTypeId !== Number(this.typeFilter)) {
        return false;
      }

      // 3. Date Range Filter
      if (this.fromDate && r.startDate < this.fromDate) {
        return false;
      }
      if (this.toDate && r.endDate > this.toDate) {
        return false;
      }

      // 4. Search Keyword Filter
      if (this.searchTerm.trim()) {
        const query = this.searchTerm.toLowerCase().trim();
        const matchesReason = r.reason.toLowerCase().includes(query);
        const matchesType = r.leaveTypeName.toLowerCase().includes(query);
        const matchesId = r.id.toString().includes(query);
        return matchesReason || matchesType || matchesId;
      }

      return true;
    });
  }

  resetFilters(): void {
    this.searchTerm = '';
    this.statusFilter = 'ALL';
    this.typeFilter = 'ALL';
    this.fromDate = '';
    this.toDate = '';
    this.applyFilters();
  }

  get paginatedRequests(): LeaveRequestDto[] {
    const start = (this.currentPage - 1) * this.pageSize;
    return this.filteredRequests.slice(start, start + this.pageSize);
  }

  onPageChange(page: number): void {
    this.currentPage = page;
  }

  // Cancel Request Action Trigger
  openCancelModal(request: LeaveRequestDto): void {
    if (request.status !== 'PENDING') {
      this.toastService.showWarning('Invalid Action', 'Only PENDING requests can be cancelled.');
      return;
    }
    this.selectedRequestToCancel = request;
    this.showCancelModal = true;
  }

  confirmCancel(): void {
    if (!this.selectedRequestToCancel || this.cancelling) return;

    this.cancelling = true;
    const reqId = this.selectedRequestToCancel.id;

    this.leaveService.cancelLeaveRequest(reqId).subscribe({
      next: (updated) => {
        this.cancelling = false;
        this.showCancelModal = false;
        this.selectedRequestToCancel = null;

        // Update local item
        const index = this.requests.findIndex(r => r.id === reqId);
        if (index !== -1) {
          this.requests[index] = updated;
        }

        this.applyFilters();
        this.toastService.showSuccess(
          'Request Cancelled',
          `Leave request #${reqId} has been cancelled successfully. Your pending leave balance has been restored.`
        );
      },
      error: (err) => {
        this.cancelling = false;
        this.showCancelModal = false;
        const msg = err.error?.message || 'Failed to cancel leave request.';
        this.toastService.showError('Cancellation Failed', msg);
      }
    });
  }

  closeCancelModal(): void {
    this.showCancelModal = false;
    this.selectedRequestToCancel = null;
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
