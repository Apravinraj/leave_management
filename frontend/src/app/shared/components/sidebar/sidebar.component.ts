import { Component, Input, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AuthService } from '../../../services/auth.service';
import { Role } from '../../../models/role.enum';
import { BadgeComponent } from '../badge/badge.component';

export interface NavItem {
  label: string;
  route: string;
  icon: string;
  roles: Role[];
  badge?: string;
}

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule, RouterModule, BadgeComponent],
  templateUrl: './sidebar.component.html',
  styleUrls: ['./sidebar.component.scss']
})
export class SidebarComponent implements OnInit {
  @Input() isCollapsed: boolean = false;

  navItems: NavItem[] = [
    {
      label: 'Dashboard',
      route: '/dashboard',
      icon: 'bi-grid-1x2-fill',
      roles: [Role.EMPLOYEE, Role.MANAGER, Role.ADMIN]
    },
    {
      label: 'My Leave Portal',
      route: '/employee',
      icon: 'bi-person-badge-fill',
      roles: [Role.EMPLOYEE, Role.MANAGER]
    },
    {
      label: 'My Profile',
      route: '/employee/profile',
      icon: 'bi-person-lines-fill',
      roles: [Role.EMPLOYEE, Role.MANAGER, Role.ADMIN]
    },
    {
      label: 'Apply for Leave',
      route: '/employee/apply-leave',
      icon: 'bi-calendar-plus-fill',
      roles: [Role.EMPLOYEE, Role.MANAGER]
    },
    {
      label: 'Leave History',
      route: '/employee/leave-history',
      icon: 'bi-clock-history',
      roles: [Role.EMPLOYEE, Role.MANAGER]
    },
    {
      label: 'Manager Dashboard',
      route: '/manager',
      icon: 'bi-speedometer2',
      roles: [Role.MANAGER]
    },
    {
      label: 'Pending Approvals',
      route: '/manager/approvals',
      icon: 'bi-person-check-fill',
      roles: [Role.MANAGER]
    },
    {
      label: 'Admin Console',
      route: '/admin',
      icon: 'bi-shield-lock-fill',
      roles: [Role.ADMIN]
    },
    {
      label: 'Employee Directory',
      route: '/admin/employees',
      icon: 'bi-people-fill',
      roles: [Role.ADMIN]
    },
    {
      label: 'Master Data',
      route: '/admin/master-data',
      icon: 'bi-sliders',
      roles: [Role.ADMIN]
    },
    {
      label: 'Audit Logs',
      route: '/admin/audit-logs',
      icon: 'bi-shield-check',
      roles: [Role.ADMIN]
    },
    {
      label: 'Notifications',
      route: '/notifications',
      icon: 'bi-bell-fill',
      roles: [Role.EMPLOYEE, Role.MANAGER, Role.ADMIN]
    }
  ];

  constructor(public authService: AuthService) {}

  ngOnInit(): void {}

  getUserRole(): Role | null {
    return this.authService.getUserRole();
  }

  isNavItemVisible(item: NavItem): boolean {
    const role = this.getUserRole();
    if (!role) return false;
    return item.roles.includes(role);
  }
}
