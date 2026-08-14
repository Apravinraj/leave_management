import { Component, EventEmitter, OnInit, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AuthService, UserProfileDto } from '../../../services/auth.service';
import { ThemeService, Theme } from '../../../services/theme.service';
import { Observable } from 'rxjs';
import { BadgeComponent } from '../badge/badge.component';

@Component({
  selector: 'app-topnav',
  standalone: true,
  imports: [CommonModule, RouterModule, BadgeComponent],
  templateUrl: './topnav.component.html',
  styleUrls: ['./topnav.component.scss']
})
export class TopnavComponent implements OnInit {
  @Output() toggleSidebar = new EventEmitter<void>();

  currentUser$: Observable<UserProfileDto | null>;
  currentTheme$: Observable<Theme>;
  showNotifications = false;
  showProfileMenu = false;

  notifications = [
    { id: 1, title: 'Leave Request Approved', time: '10m ago', icon: 'bi-check-circle-fill text-success' },
    { id: 2, title: 'New Team Request Pending', time: '1h ago', icon: 'bi-exclamation-circle-fill text-warning' }
  ];

  constructor(
    public authService: AuthService,
    public themeService: ThemeService
  ) {
    this.currentUser$ = this.authService.currentUser$;
    this.currentTheme$ = this.themeService.theme$;
  }

  ngOnInit(): void {}

  onSidebarToggle(): void {
    this.toggleSidebar.emit();
  }

  onThemeToggle(): void {
    this.themeService.toggleTheme();
  }

  onLogout(): void {
    this.authService.logout();
  }

  toggleNotificationsDropdown(): void {
    this.showNotifications = !this.showNotifications;
    this.showProfileMenu = false;
  }

  toggleProfileDropdown(): void {
    this.showProfileMenu = !this.showProfileMenu;
    this.showNotifications = false;
  }
}
