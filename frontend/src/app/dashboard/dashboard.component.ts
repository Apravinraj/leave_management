import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AuthService, UserProfileDto } from '../services/auth.service';
import { LeaveBalanceDto, LeaveRequestDto, LeaveService } from '../services/leave.service';
import { PageHeaderComponent } from '../shared/components/page-header/page-header.component';
import { BadgeComponent } from '../shared/components/badge/badge.component';
import { LoadingStateComponent } from '../shared/components/loading-state/loading-state.component';
import { EmptyStateComponent } from '../shared/components/empty-state/empty-state.component';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    PageHeaderComponent,
    BadgeComponent,
    LoadingStateComponent,
    EmptyStateComponent
  ],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss']
})
export class DashboardComponent implements OnInit {
  currentUser: UserProfileDto | null = null;
  leaveBalances: LeaveBalanceDto[] = [];
  recentRequests: LeaveRequestDto[] = [];
  loading = true;

  totalAllocated = 0;
  totalUsed = 0;
  totalPending = 0;
  totalAvailable = 0;

  pendingCount = 0;
  approvedCount = 0;
  rejectedCount = 0;

  constructor(
    public authService: AuthService,
    private leaveService: LeaveService
  ) {}

  ngOnInit(): void {
    this.authService.currentUser$.subscribe(user => {
      this.currentUser = user;
    });
    this.loadDashboardData();
  }

  loadDashboardData(): void {
    this.loading = true;
    
    // Fetch Leave Balances
    this.leaveService.getLeaveBalances().subscribe({
      next: (balances) => {
        this.leaveBalances = balances;
        this.calculateBalanceTotals();
      },
      error: () => {}
    });

    // Fetch My Requests
    this.leaveService.getMyLeaveRequests().subscribe({
      next: (requests) => {
        this.recentRequests = requests.slice(0, 5);
        this.pendingCount = requests.filter(r => r.status === 'PENDING').length;
        this.approvedCount = requests.filter(r => r.status === 'APPROVED').length;
        this.rejectedCount = requests.filter(r => r.status === 'REJECTED').length;
        this.loading = false;
      },
      error: () => {
        this.loading = false;
      }
    });
  }

  calculateBalanceTotals(): void {
    this.totalAllocated = this.leaveBalances.reduce((sum, b) => sum + b.allocatedDays, 0);
    this.totalUsed = this.leaveBalances.reduce((sum, b) => sum + b.usedDays, 0);
    this.totalPending = this.leaveBalances.reduce((sum, b) => sum + b.pendingDays, 0);
    this.totalAvailable = this.leaveBalances.reduce((sum, b) => sum + b.availableDays, 0);
  }

  getStatusBadgeType(status: string): 'emerald' | 'amber' | 'danger' | 'secondary' {
    switch (status) {
      case 'APPROVED': return 'emerald';
      case 'PENDING': return 'amber';
      case 'REJECTED': return 'danger';
      default: return 'secondary';
    }
  }
}
