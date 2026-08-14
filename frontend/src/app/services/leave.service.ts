import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

export interface LeaveTypeDto {
  id: number;
  name: string;
  description: string;
  annualAllocation: number;
  carryForwardAllowed: boolean;
  maxCarryForwardDays: number;
  status: string;
}

export interface LeaveBalanceDto {
  id: number;
  leaveTypeId: number;
  leaveTypeName: string;
  year: number;
  allocatedDays: number;
  usedDays: number;
  pendingDays: number;
  availableDays: number;
}

export interface CreateLeaveRequestPayload {
  leaveTypeId: number;
  startDate: string;
  endDate: string;
  reason: string;
}

export interface LeaveRequestDto {
  id: number;
  employeeId: number;
  employeeName: string;
  employeeCode: string;
  leaveTypeId: number;
  leaveTypeName: string;
  startDate: string;
  endDate: string;
  numberOfDays: number;
  reason: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED' | 'CANCELLED';
  appliedAt: string;
  reviewedAt?: string;
  reviewedBy?: string;
  rejectionReason?: string;
  cancelledAt?: string;
}

export interface ManagerDashboardStatsDto {
  totalTeamMembers: number;
  pendingRequestsCount: number;
  approvedRequestsCount: number;
  rejectedRequestsCount: number;
  currentlyOnLeaveCount: number;
  upcomingLeavesCount: number;
}

export interface ReviewLeaveRequestPayload {
  rejectionReason: string;
}

@Injectable({
  providedIn: 'root'
})
export class LeaveService {
  private apiUrl = `${environment.apiUrl}/leaves`;

  constructor(private http: HttpClient) {}

  public getLeaveTypes(): Observable<LeaveTypeDto[]> {
    return this.http.get<LeaveTypeDto[]>(`${this.apiUrl}/types`);
  }

  public getLeaveBalances(year?: number): Observable<LeaveBalanceDto[]> {
    let params = new HttpParams();
    if (year) {
      params = params.set('year', year.toString());
    }
    return this.http.get<LeaveBalanceDto[]>(`${this.apiUrl}/balances`, { params });
  }

  public getLeaveBalance(year?: number): Observable<LeaveBalanceDto[]> {
    return this.getLeaveBalances(year);
  }

  public applyLeave(payload: CreateLeaveRequestPayload): Observable<LeaveRequestDto> {
    return this.http.post<LeaveRequestDto>(`${this.apiUrl}`, payload);
  }

  public getMyLeaveRequests(): Observable<LeaveRequestDto[]> {
    return this.http.get<LeaveRequestDto[]>(`${this.apiUrl}/my-requests`);
  }

  public cancelLeaveRequest(id: number): Observable<LeaveRequestDto> {
    return this.http.put<LeaveRequestDto>(`${this.apiUrl}/${id}/cancel`, {});
  }

  // Manager APIs
  public getManagerStats(): Observable<ManagerDashboardStatsDto> {
    return this.http.get<ManagerDashboardStatsDto>(`${this.apiUrl}/manager/stats`);
  }

  public getPendingTeamRequests(): Observable<LeaveRequestDto[]> {
    return this.http.get<LeaveRequestDto[]>(`${this.apiUrl}/manager/pending`);
  }

  public getTeamLeaveHistory(): Observable<LeaveRequestDto[]> {
    return this.http.get<LeaveRequestDto[]>(`${this.apiUrl}/manager/team-history`);
  }

  public approveLeaveRequest(id: number): Observable<LeaveRequestDto> {
    return this.http.put<LeaveRequestDto>(`${this.apiUrl}/${id}/approve`, {});
  }

  public rejectLeaveRequest(id: number, rejectionReason: string): Observable<LeaveRequestDto> {
    return this.http.put<LeaveRequestDto>(`${this.apiUrl}/${id}/reject`, { rejectionReason });
  }
}
