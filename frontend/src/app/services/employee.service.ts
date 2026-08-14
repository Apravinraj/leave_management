import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Role } from '../models/role.enum';
import { environment } from '../../environments/environment';

export interface EmployeeProfileResponseDto {
  id: number;
  employeeCode: string;
  firstName: string;
  lastName: string;
  fullName: string;
  email: string;
  phone?: string;
  dateOfBirth?: string;
  joiningDate: string;
  departmentId?: number;
  departmentName?: string;
  designation?: string;
  managerId?: number;
  managerName?: string;
  role: Role;
  status: string;
  createdAt: string;
  updatedAt?: string;
}

export interface UpdateEmployeeProfileRequest {
  firstName: string;
  lastName: string;
  phone?: string;
  dateOfBirth?: string;
}

@Injectable({
  providedIn: 'root'
})
export class EmployeeService {
  private apiUrl = `${environment.apiUrl}/employees`;

  constructor(private http: HttpClient) {}

  public getMyProfile(): Observable<EmployeeProfileResponseDto> {
    return this.http.get<EmployeeProfileResponseDto>(`${this.apiUrl}/me/profile`);
  }

  public updateMyProfile(payload: UpdateEmployeeProfileRequest): Observable<EmployeeProfileResponseDto> {
    return this.http.put<EmployeeProfileResponseDto>(`${this.apiUrl}/me/profile`, payload);
  }
}
