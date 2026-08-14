import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { DepartmentDto } from './admin-employee.service';
import { LeaveTypeDto } from './leave.service';
import { environment } from '../../environments/environment';

export interface DepartmentPayload {
  name: string;
  description?: string;
  status: 'ACTIVE' | 'INACTIVE';
}

export interface LeaveTypePayload {
  name: string;
  description?: string;
  annualAllocation: number;
  carryForwardAllowed: boolean;
  maxCarryForwardDays?: number;
  status: 'ACTIVE' | 'INACTIVE';
}

@Injectable({
  providedIn: 'root'
})
export class AdminMasterDataService {
  private apiUrl = `${environment.apiUrl}/admin/master-data`;

  constructor(private http: HttpClient) {}

  // DEPARTMENTS
  public getAllDepartments(): Observable<DepartmentDto[]> {
    return this.http.get<DepartmentDto[]>(`${this.apiUrl}/departments`);
  }

  public createDepartment(payload: DepartmentPayload): Observable<DepartmentDto> {
    return this.http.post<DepartmentDto>(`${this.apiUrl}/departments`, payload);
  }

  public updateDepartment(id: number, payload: DepartmentPayload): Observable<DepartmentDto> {
    return this.http.put<DepartmentDto>(`${this.apiUrl}/departments/${id}`, payload);
  }

  public toggleDepartmentStatus(id: number): Observable<DepartmentDto> {
    return this.http.put<DepartmentDto>(`${this.apiUrl}/departments/${id}/status`, {});
  }

  // LEAVE TYPES
  public getAllLeaveTypes(): Observable<LeaveTypeDto[]> {
    return this.http.get<LeaveTypeDto[]>(`${this.apiUrl}/leave-types`);
  }

  public createLeaveType(payload: LeaveTypePayload): Observable<LeaveTypeDto> {
    return this.http.post<LeaveTypeDto>(`${this.apiUrl}/leave-types`, payload);
  }

  public updateLeaveType(id: number, payload: LeaveTypePayload): Observable<LeaveTypeDto> {
    return this.http.put<LeaveTypeDto>(`${this.apiUrl}/leave-types/${id}`, payload);
  }

  public toggleLeaveTypeStatus(id: number): Observable<LeaveTypeDto> {
    return this.http.put<LeaveTypeDto>(`${this.apiUrl}/leave-types/${id}/status`, {});
  }
}
