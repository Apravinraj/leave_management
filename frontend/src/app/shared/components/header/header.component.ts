import { Component, Input, OnInit, ElementRef, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AuthService, UserProfileDto } from '../../../services/auth.service';
import { NotificationDto, NotificationService } from '../../../services/notification.service';
import { Observable } from 'rxjs';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.scss']
})
export class HeaderComponent implements OnInit {
  @Input() backendStatus: string = 'CHECKING';
  currentUser$: Observable<UserProfileDto | null>;
  unreadCount$: Observable<number>;

  showNotifDropdown = false;
  notifications: NotificationDto[] = [];
  loadingNotifs = false;

  constructor(
    public authService: AuthService,
    private notificationService: NotificationService,
    private elementRef: ElementRef
  ) {
    this.currentUser$ = this.authService.currentUser$;
    this.unreadCount$ = this.notificationService.unreadCount$;
  }

  ngOnInit(): void {
    this.notificationService.fetchUnreadCount().subscribe();
  }

  toggleNotifDropdown(): void {
    this.showNotifDropdown = !this.showNotifDropdown;
    if (this.showNotifDropdown) {
      this.loadRecentNotifications();
    }
  }

  loadRecentNotifications(): void {
    this.loadingNotifs = true;
    this.notificationService.getUserNotifications().subscribe({
      next: (data) => {
        this.notifications = data.slice(0, 5);
        this.loadingNotifs = false;
      },
      error: () => this.loadingNotifs = false
    });
  }

  markAsRead(item: NotificationDto, event: Event): void {
    event.stopPropagation();
    if (item.isRead) return;

    this.notificationService.markAsRead(item.id).subscribe({
      next: () => {
        item.isRead = true;
      }
    });
  }

  markAllAsRead(event: Event): void {
    event.stopPropagation();
    this.notificationService.markAllAsRead().subscribe({
      next: () => {
        this.notifications.forEach(n => n.isRead = true);
      }
    });
  }

  @HostListener('document:click', ['$event'])
  onClickOutside(event: Event): void {
    if (!this.elementRef.nativeElement.contains(event.target)) {
      this.showNotifDropdown = false;
    }
  }

  onLogout(): void {
    this.authService.logout();
  }
}
