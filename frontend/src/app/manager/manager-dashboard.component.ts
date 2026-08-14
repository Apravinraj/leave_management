import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { LeaveRequestDto, LeaveService, ManagerDashboardStatsDto } from '../services/leave.service';
import { ToastService } from '../services/toast.service';
import { PageHeaderComponent, Breadcrumb } from '../shared/components/page-header/page-header.component';
import { BadgeComponent } from '../shared/components/badge/badge.component';
import { LoadingStateComponent } from '../shared/components/loading-state/loading-state.component';
import { EmptyStateComponent } from '../shared/components/empty-state/empty-state.component';

@Component({
  selector: 'app-manager-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    PageHeaderComponent,
    BadgeComponent,
    LoadingStateComponent,
    EmptyStateComponent
  ],
  templateUrl: './manager-dashboard.component.html',
  styleUrls: ['./manager-dashboard.component.scss']
})
export class ManagerDashboardComponent implements OnInit {
  stats: ManagerDashboardStatsDto | null = null;
  currentlyOnLeave: LeaveRequestDto[] = [];
  upcomingLeaves: LeaveRequestDto[] = [];
  pendingRequests: LeaveRequestDto[] = [];
  loading = true;

  todayStr: string = new Date().toISOString().split('T')[0];

  breadcrumbs: Breadcrumb[] = [
    { label: 'Dashboard', route: '/dashboard' },
    { label: 'Manager Overview' }
  ];

  constructor(
    private leaveService: LeaveService,
    private toastService: ToastService
  ) {}

  ngOnInit(): void {
    this.loadDashboardData();
  }

  loadDashboardData(): void {
    this.loading = true;
    this.leaveService.getManagerStats().subscribe({
      next: (statsData) => {
        this.stats = statsData;
        this.leaveService.getTeamLeaveHistory().subscribe({
          next: (teamHistory) => {
            const today = this.todayStr;

            this.currentlyOnLeave = teamHistory.filter(r =>
              r.status === 'APPROVED' && r.startDate <= today && r.endDate >= today
            );

            this.upcomingLeaves = teamHistory.filter(r =>
              r.status === 'APPROVED' && r.startDate > today
            ).sort((a, b) => a.startDate.localeCompare(b.startDate));

            this.pendingRequests = teamHistory.filter(r =>
              r.status === 'PENDING'
            );

            this.loading = false;
          },
          error: () => {
            this.loading = false;
          }
        });
      },
      error: (err) => {
        this.loading = false;
        this.toastService.showError('Error Loading Stats', err.error?.message || 'Unable to fetch manager dashboard stats.');
      }
    });
  }
}
