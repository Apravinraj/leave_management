import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

export interface DepartmentUsageDto {
  departmentName: string;
  totalDays: number;
  employeeCount: number;
}

export interface LeaveTypeUsageDto {
  leaveTypeName: string;
  totalDays: number;
  requestCount: number;
}

export interface MonthlyTrendDto {
  month: number;
  monthName: string;
  applicationCount: number;
  approvedDays: number;
}

export interface AdminDashboardAnalyticsDto {
  totalEmployees: number;
  activeEmployees: number;
  inactiveEmployees: number;
  totalManagers: number;
  totalDepartments: number;
  pendingRequests: number;
  approvedRequests: number;
  rejectedRequests: number;
  cancelledRequests: number;
  currentlyOnLeaveCount: number;
  statusDistribution: { [key: string]: number };
  departmentUsage: DepartmentUsageDto[];
  leaveTypeUsage: LeaveTypeUsageDto[];
  monthlyTrend: MonthlyTrendDto[];
}

@Injectable({
  providedIn: 'root'
})
export class AdminDashboardAnalyticsService {
  private apiUrl = `${environment.apiUrl}/admin/dashboard`;

  constructor(private http: HttpClient) {}

  public getDashboardStats(year?: number, departmentId?: number, leaveTypeId?: number): Observable<AdminDashboardAnalyticsDto> {
    let params = new HttpParams();
    if (year) params = params.set('year', year.toString());
    if (departmentId) params = params.set('departmentId', departmentId.toString());
    if (leaveTypeId) params = params.set('leaveTypeId', leaveTypeId.toString());

    return this.http.get<AdminDashboardAnalyticsDto>(`${this.apiUrl}/stats`, { params });
  }
}
