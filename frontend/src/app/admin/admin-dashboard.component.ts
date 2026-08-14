import { Component, ElementRef, OnInit, ViewChild, AfterViewInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { AdminDashboardAnalyticsDto, AdminDashboardAnalyticsService } from '../services/admin-dashboard.service';
import { AdminEmployeeService, DepartmentDto } from '../services/admin-employee.service';
import { LeaveService, LeaveTypeDto } from '../services/leave.service';
import { ToastService } from '../services/toast.service';
import { PageHeaderComponent, Breadcrumb } from '../shared/components/page-header/page-header.component';
import { BadgeComponent } from '../shared/components/badge/badge.component';
import { SkeletonLoaderComponent } from '../shared/components/skeleton-loader/skeleton-loader.component';
import { Chart, registerables } from 'chart.js';

Chart.register(...registerables);

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterModule,
    PageHeaderComponent,
    BadgeComponent,
    SkeletonLoaderComponent
  ],
  templateUrl: './admin-dashboard.component.html',
  styleUrls: ['./admin-dashboard.component.scss']
})
export class AdminDashboardComponent implements OnInit, AfterViewInit, OnDestroy {
  stats: AdminDashboardAnalyticsDto | null = null;
  departments: DepartmentDto[] = [];
  leaveTypes: LeaveTypeDto[] = [];
  loading = true;

  // Filter Models
  selectedYear: number = new Date().getFullYear();
  selectedDepartment: string = 'ALL';
  selectedLeaveType: string = 'ALL';

  availableYears: number[] = [2026, 2025, 2024];

  // Chart instances
  @ViewChild('statusChartCanvas') statusChartCanvas!: ElementRef<HTMLCanvasElement>;
  @ViewChild('deptChartCanvas') deptChartCanvas!: ElementRef<HTMLCanvasElement>;
  @ViewChild('leaveTypeChartCanvas') leaveTypeChartCanvas!: ElementRef<HTMLCanvasElement>;
  @ViewChild('monthlyChartCanvas') monthlyChartCanvas!: ElementRef<HTMLCanvasElement>;

  private statusChart?: Chart;
  private deptChart?: Chart;
  private leaveTypeChart?: Chart;
  private monthlyChart?: Chart;

  breadcrumbs: Breadcrumb[] = [
    { label: 'Dashboard', route: '/dashboard' },
    { label: 'Admin Visual Analytics' }
  ];

  constructor(
    private analyticsService: AdminDashboardAnalyticsService,
    private adminEmployeeService: AdminEmployeeService,
    private leaveService: LeaveService,
    private toastService: ToastService
  ) {}

  ngOnInit(): void {
    this.loadMetadata();
  }

  ngAfterViewInit(): void {
    this.loadAnalyticsData();
  }

  ngOnDestroy(): void {
    this.destroyCharts();
  }

  loadMetadata(): void {
    this.adminEmployeeService.getDepartments().subscribe({
      next: (deps) => this.departments = deps
    });
    this.leaveService.getLeaveTypes().subscribe({
      next: (lts) => this.leaveTypes = lts
    });
  }

  loadAnalyticsData(): void {
    this.loading = true;
    const deptId = this.selectedDepartment !== 'ALL' ? Number(this.selectedDepartment) : undefined;
    const typeId = this.selectedLeaveType !== 'ALL' ? Number(this.selectedLeaveType) : undefined;

    this.analyticsService.getDashboardStats(this.selectedYear, deptId, typeId).subscribe({
      next: (data) => {
        this.stats = data;
        this.loading = false;
        setTimeout(() => this.renderCharts(), 100);
      },
      error: (err) => {
        this.loading = false;
        this.toastService.showError('Analytics Failed', err.error?.message || 'Failed to load visual analytics.');
      }
    });
  }

  applyFilters(): void {
    this.loadAnalyticsData();
  }

  resetFilters(): void {
    this.selectedYear = 2026;
    this.selectedDepartment = 'ALL';
    this.selectedLeaveType = 'ALL';
    this.loadAnalyticsData();
  }

  private destroyCharts(): void {
    if (this.statusChart) this.statusChart.destroy();
    if (this.deptChart) this.deptChart.destroy();
    if (this.leaveTypeChart) this.leaveTypeChart.destroy();
    if (this.monthlyChart) this.monthlyChart.destroy();
  }

  private renderCharts(): void {
    if (!this.stats) return;
    this.destroyCharts();

    // 1. Status Distribution (Doughnut Chart)
    if (this.statusChartCanvas) {
      const dist = this.stats.statusDistribution || {};
      this.statusChart = new Chart(this.statusChartCanvas.nativeElement, {
        type: 'doughnut',
        data: {
          labels: ['Pending', 'Approved', 'Rejected', 'Cancelled'],
          datasets: [{
            data: [dist['PENDING'] || 0, dist['APPROVED'] || 0, dist['REJECTED'] || 0, dist['CANCELLED'] || 0],
            backgroundColor: ['#d97706', '#10b981', '#ef4444', '#6b7280'],
            borderWidth: 0
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { position: 'bottom' }
          }
        }
      });
    }

    // 2. Department Usage (Bar Chart)
    if (this.deptChartCanvas) {
      const deptData = this.stats.departmentUsage || [];
      this.deptChart = new Chart(this.deptChartCanvas.nativeElement, {
        type: 'bar',
        data: {
          labels: deptData.map(d => d.departmentName),
          datasets: [{
            label: 'Total Approved Days',
            data: deptData.map(d => d.totalDays),
            backgroundColor: '#3b82f6',
            borderRadius: 6
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: { legend: { display: false } },
          scales: {
            y: { beginAtZero: true }
          }
        }
      });
    }

    // 3. Leave Type Usage (Pie Chart)
    if (this.leaveTypeChartCanvas) {
      const typeData = this.stats.leaveTypeUsage || [];
      this.leaveTypeChart = new Chart(this.leaveTypeChartCanvas.nativeElement, {
        type: 'pie',
        data: {
          labels: typeData.map(t => t.leaveTypeName),
          datasets: [{
            data: typeData.map(t => t.totalDays),
            backgroundColor: ['#10b981', '#f97316', '#9333ea', '#3b82f6', '#d97706'],
            borderWidth: 0
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: { legend: { position: 'bottom' } }
        }
      });
    }

    // 4. Monthly Trend (Line Chart)
    if (this.monthlyChartCanvas) {
      const monthly = this.stats.monthlyTrend || [];
      this.monthlyChart = new Chart(this.monthlyChartCanvas.nativeElement, {
        type: 'line',
        data: {
          labels: monthly.map(m => m.monthName),
          datasets: [{
            label: 'Application Volume',
            data: monthly.map(m => m.applicationCount),
            borderColor: '#f97316',
            backgroundColor: 'rgba(249, 115, 22, 0.12)',
            fill: true,
            tension: 0.35,
            pointRadius: 4
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          scales: {
            y: { beginAtZero: true }
          }
        }
      });
    }
  }
}
