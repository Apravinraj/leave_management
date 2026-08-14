import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Role } from '../models/role.enum';
import { LeaveBalanceDto } from './leave.service';
import { environment } from '../../environments/environment';

export interface AdminEmployeeDetailDto {
  id: number;
  employeeCode: string;
  firstName: string;
  lastName: string;
  fullName: string;
  email: string;
  phone?: string;
  dateOfBirth?: string;
  joiningDate?: string;
  departmentId?: number;
  departmentName?: string;
  designation?: string;
  managerId?: number;
  managerName?: string;
  role: Role;
  status: 'ACTIVE' | 'INACTIVE';
  userEnabled: boolean;
  createdAt: string;
  updatedAt?: string;
  leaveBalances: LeaveBalanceDto[];
}

export interface AdminCreateEmployeePayload {
  employeeCode: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  dateOfBirth?: string;
  joiningDate?: string;
  departmentId: number;
  designation?: string;
  managerId?: number;
  role: Role;
  password?: string;
}

export interface AdminUpdateEmployeePayload {
  firstName: string;
  lastName: string;
  phone?: string;
  dateOfBirth?: string;
  joiningDate?: string;
  departmentId: number;
  designation?: string;
  managerId?: number;
  role: Role;
  status: 'ACTIVE' | 'INACTIVE';
}

export interface DepartmentDto {
  id: number;
  name: string;
  description: string;
  status: string;
}

export interface ManagerOptionDto {
  id: number;
  employeeCode: string;
  name: string;
  designation: string;
  departmentName: string;
}

@Injectable({
  providedIn: 'root'
})
export class AdminEmployeeService {
  private apiUrl = `${environment.apiUrl}/admin/employees`;

  constructor(private http: HttpClient) {}

  public getAllEmployees(): Observable<AdminEmployeeDetailDto[]> {
    return this.http.get<AdminEmployeeDetailDto[]>(`${this.apiUrl}`);
  }

  public getEmployeeDetail(id: number): Observable<AdminEmployeeDetailDto> {
    return this.http.get<AdminEmployeeDetailDto>(`${this.apiUrl}/${id}`);
  }

  public createEmployee(payload: AdminCreateEmployeePayload): Observable<AdminEmployeeDetailDto> {
    return this.http.post<AdminEmployeeDetailDto>(`${this.apiUrl}`, payload);
  }

  public updateEmployee(id: number, payload: AdminUpdateEmployeePayload): Observable<AdminEmployeeDetailDto> {
    return this.http.put<AdminEmployeeDetailDto>(`${this.apiUrl}/${id}`, payload);
  }

  public toggleEmployeeStatus(id: number): Observable<AdminEmployeeDetailDto> {
    return this.http.put<AdminEmployeeDetailDto>(`${this.apiUrl}/${id}/status`, {});
  }

  public updateEmployeeLeaveBalance(id: number, leaveBalanceId: number, allocatedDays: number): Observable<AdminEmployeeDetailDto> {
    return this.http.put<AdminEmployeeDetailDto>(`${this.apiUrl}/${id}/leave-balances`, {
      leaveBalanceId,
      allocatedDays
    });
  }

  public getDepartments(): Observable<DepartmentDto[]> {
    return this.http.get<DepartmentDto[]>(`${this.apiUrl}/meta/departments`);
  }

  public getManagers(): Observable<ManagerOptionDto[]> {
    return this.http.get<ManagerOptionDto[]>(`${this.apiUrl}/meta/managers`);
  }
}
