import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { NotificationDto, NotificationService } from '../services/notification.service';
import { ToastService } from '../services/toast.service';
import { PageHeaderComponent, Breadcrumb } from '../shared/components/page-header/page-header.component';
import { BadgeComponent } from '../shared/components/badge/badge.component';
import { LoadingStateComponent } from '../shared/components/loading-state/loading-state.component';
import { EmptyStateComponent } from '../shared/components/empty-state/empty-state.component';
import { PaginationComponent } from '../shared/components/pagination/pagination.component';

@Component({
  selector: 'app-notifications',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    PageHeaderComponent,
    BadgeComponent,
    LoadingStateComponent,
    EmptyStateComponent,
    PaginationComponent
  ],
  templateUrl: './notifications.component.html',
  styleUrls: ['./notifications.component.scss']
})
export class NotificationsComponent implements OnInit {
  notifications: NotificationDto[] = [];
  filteredNotifications: NotificationDto[] = [];
  loading = true;

  activeTab: 'ALL' | 'UNREAD' = 'ALL';

  currentPage = 1;
  pageSize = 10;

  breadcrumbs: Breadcrumb[] = [
    { label: 'Dashboard', route: '/dashboard' },
    { label: 'Notifications' }
  ];

  constructor(
    private notificationService: NotificationService,
    private toastService: ToastService
  ) {}

  ngOnInit(): void {
    this.loadNotifications();
  }

  loadNotifications(): void {
    this.loading = true;
    this.notificationService.getUserNotifications().subscribe({
      next: (data) => {
        this.notifications = data;
        this.applyFilter();
        this.loading = false;
      },
      error: (err) => {
        this.loading = false;
        this.toastService.showError('Error Loading Notifications', err.error?.message || 'Failed to fetch notifications.');
      }
    });
  }

  applyFilter(): void {
    this.currentPage = 1;
    if (this.activeTab === 'UNREAD') {
      this.filteredNotifications = this.notifications.filter(n => !n.isRead);
    } else {
      this.filteredNotifications = [...this.notifications];
    }
  }

  get paginatedNotifications(): NotificationDto[] {
    const start = (this.currentPage - 1) * this.pageSize;
    return this.filteredNotifications.slice(start, start + this.pageSize);
  }

  onPageChange(page: number): void {
    this.currentPage = page;
  }

  markAsRead(item: NotificationDto): void {
    if (item.isRead) return;

    this.notificationService.markAsRead(item.id).subscribe({
      next: () => {
        item.isRead = true;
        this.applyFilter();
        this.toastService.showSuccess('Marked as Read', 'Notification marked as read.');
      }
    });
  }

  markAllAsRead(): void {
    this.notificationService.markAllAsRead().subscribe({
      next: () => {
        this.notifications.forEach(n => n.isRead = true);
        this.applyFilter();
        this.toastService.showSuccess('All Marked as Read', 'All notifications have been marked as read.');
      }
    });
  }

  getBadgeType(type: string): 'emerald' | 'amber' | 'danger' | 'purple' | 'secondary' {
    switch (type) {
      case 'LEAVE_SUBMITTED':
      case 'NEW_TEAM_LEAVE_REQUEST': return 'amber';
      case 'LEAVE_APPROVAL': return 'emerald';
      case 'LEAVE_REJECTION': return 'danger';
      case 'ACCOUNT_EVENT': return 'purple';
      default: return 'secondary';
    }
  }
}
