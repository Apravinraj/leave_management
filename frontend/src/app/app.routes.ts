import { Routes } from '@angular/router';
import { LoginComponent } from './authentication/login/login.component';
import { AdminLoginComponent } from './authentication/admin-login/admin-login.component';
import { DashboardComponent } from './dashboard/dashboard.component';
import { EmployeeDashboardComponent } from './employee/employee-dashboard.component';
import { EmployeeProfileComponent } from './employee/profile/employee-profile.component';
import { ApplyLeaveComponent } from './employee/apply-leave/apply-leave.component';
import { LeaveHistoryComponent } from './employee/leave-history/leave-history.component';
import { ManagerDashboardComponent } from './manager/manager-dashboard.component';
import { ManagerApprovalsComponent } from './manager/approvals/manager-approvals.component';
import { AdminDashboardComponent } from './admin/admin-dashboard.component';
import { AdminEmployeesComponent } from './admin/employees/admin-employees.component';
import { AdminMasterDataComponent } from './admin/master-data/admin-master-data.component';
import { AdminAuditLogsComponent } from './admin/audit-logs/admin-audit-logs.component';
import { NotificationsComponent } from './notifications/notifications.component';
import { AuthGuard } from './guards/auth.guard';
import { RoleGuard } from './guards/role.guard';
import { Role } from './models/role.enum';

export const routes: Routes = [
  { path: '', redirectTo: 'login', pathMatch: 'full' },
  { path: 'login', component: LoginComponent },
  { path: 'admin-login', component: AdminLoginComponent },
  {
    path: 'dashboard',
    component: DashboardComponent,
    canActivate: [AuthGuard]
  },
  {
    path: 'notifications',
    component: NotificationsComponent,
    canActivate: [AuthGuard]
  },
  {
    path: 'employee',
    component: EmployeeDashboardComponent,
    canActivate: [AuthGuard, RoleGuard],
    data: { roles: [Role.EMPLOYEE, Role.MANAGER, Role.ADMIN] }
  },
  {
    path: 'employee/profile',
    component: EmployeeProfileComponent,
    canActivate: [AuthGuard]
  },
  {
    path: 'employee/apply-leave',
    component: ApplyLeaveComponent,
    canActivate: [AuthGuard]
  },
  {
    path: 'employee/leave-history',
    component: LeaveHistoryComponent,
    canActivate: [AuthGuard]
  },
  {
    path: 'manager',
    component: ManagerDashboardComponent,
    canActivate: [AuthGuard, RoleGuard],
    data: { roles: [Role.MANAGER, Role.ADMIN] }
  },
  {
    path: 'manager/approvals',
    component: ManagerApprovalsComponent,
    canActivate: [AuthGuard, RoleGuard],
    data: { roles: [Role.MANAGER, Role.ADMIN] }
  },
  {
    path: 'admin',
    component: AdminDashboardComponent,
    canActivate: [AuthGuard, RoleGuard],
    data: { roles: [Role.ADMIN, Role.MANAGER] }
  },
  {
    path: 'admin/employees',
    component: AdminEmployeesComponent,
    canActivate: [AuthGuard, RoleGuard],
    data: { roles: [Role.ADMIN] }
  },
  {
    path: 'admin/master-data',
    component: AdminMasterDataComponent,
    canActivate: [AuthGuard, RoleGuard],
    data: { roles: [Role.ADMIN] }
  },
  {
    path: 'admin/audit-logs',
    component: AdminAuditLogsComponent,
    canActivate: [AuthGuard, RoleGuard],
    data: { roles: [Role.ADMIN] }
  },
  { path: '**', redirectTo: 'login' }
];
