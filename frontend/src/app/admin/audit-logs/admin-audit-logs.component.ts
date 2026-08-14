import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { AuditLogDto, AuditLogService } from '../../services/audit-log.service';
import { ToastService } from '../../services/toast.service';
import { PageHeaderComponent, Breadcrumb } from '../../shared/components/page-header/page-header.component';
import { BadgeComponent } from '../../shared/components/badge/badge.component';
import { LoadingStateComponent } from '../../shared/components/loading-state/loading-state.component';
import { EmptyStateComponent } from '../../shared/components/empty-state/empty-state.component';
import { PaginationComponent } from '../../shared/components/pagination/pagination.component';

@Component({
  selector: 'app-admin-audit-logs',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterModule,
    PageHeaderComponent,
    BadgeComponent,
    LoadingStateComponent,
    EmptyStateComponent,
    PaginationComponent
  ],
  templateUrl: './admin-audit-logs.component.html',
  styleUrls: ['./admin-audit-logs.component.scss']
})
export class AdminAuditLogsComponent implements OnInit {
  logs: AuditLogDto[] = [];
  filteredLogs: AuditLogDto[] = [];
  loading = true;

  searchTerm = '';
  actionFilter = 'ALL';
  fromDate = '';
  toDate = '';

  currentPage = 1;
  pageSize = 10;

  availableActions: string[] = [
    'ALL',
    'LOGIN',
    'EMPLOYEE_CREATED',
    'EMPLOYEE_UPDATED',
    'EMPLOYEE_STATUS_CHANGED',
    'LEAVE_APPLIED',
    'LEAVE_CANCELLED',
    'LEAVE_APPROVED',
    'LEAVE_REJECTED',
    'LEAVE_BALANCE_UPDATED',
    'DEPARTMENT_CHANGED',
    'LEAVE_TYPE_CHANGED'
  ];

  breadcrumbs: Breadcrumb[] = [
    { label: 'Dashboard', route: '/dashboard' },
    { label: 'Admin Console', route: '/admin' },
    { label: 'System Audit Logs' }
  ];

  constructor(
    private auditService: AuditLogService,
    private toastService: ToastService
  ) {}

  ngOnInit(): void {
    this.loadLogs();
  }

  loadLogs(): void {
    this.loading = true;
    this.auditService.getAllAuditLogs().subscribe({
      next: (data) => {
        this.logs = data;
        this.applyFilters();
        this.loading = false;
      },
      error: (err) => {
        this.loading = false;
        this.toastService.showError('Error Loading Audit Logs', err.error?.message || 'Failed to fetch audit log records.');
      }
    });
  }

  applyFilters(): void {
    this.currentPage = 1;

    this.filteredLogs = this.logs.filter(log => {
      // Action Filter
      if (this.actionFilter !== 'ALL' && log.action !== this.actionFilter) {
        return false;
      }
      // Date Range Filter
      const logDate = log.createdAt.split('T')[0];
      if (this.fromDate && logDate < this.fromDate) return false;
      if (this.toDate && logDate > this.toDate) return false;

      // Search Term
      if (this.searchTerm.trim()) {
        const q = this.searchTerm.toLowerCase().trim();
        const matchesDesc = log.description.toLowerCase().includes(q);
        const matchesUser = log.userFullName.toLowerCase().includes(q) || log.username.toLowerCase().includes(q);
        const matchesAction = log.action.toLowerCase().includes(q);
        const matchesEntity = log.entityType.toLowerCase().includes(q);
        return matchesDesc || matchesUser || matchesAction || matchesEntity;
      }

      return true;
    });
  }

  get paginatedLogs(): AuditLogDto[] {
    const start = (this.currentPage - 1) * this.pageSize;
    return this.filteredLogs.slice(start, start + this.pageSize);
  }

  onPageChange(page: number): void {
    this.currentPage = page;
  }

  resetFilters(): void {
    this.searchTerm = '';
    this.actionFilter = 'ALL';
    this.fromDate = '';
    this.toDate = '';
    this.applyFilters();
  }

  getActionBadgeType(action: string): 'emerald' | 'amber' | 'danger' | 'purple' | 'secondary' {
    if (action.includes('APPROVED') || action.includes('CREATED')) return 'emerald';
    if (action.includes('APPLIED') || action.includes('LOGIN')) return 'amber';
    if (action.includes('REJECTED') || action.includes('CANCELLED')) return 'danger';
    if (action.includes('STATUS') || action.includes('ROLE')) return 'purple';
    return 'secondary';
  }
}
