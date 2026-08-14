import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { BehaviorSubject, Observable, tap, catchError, of } from 'rxjs';
import { Role } from '../models/role.enum';
import { environment } from '../../environments/environment';

export interface JwtAuthResponse {
  accessToken: string;
  tokenType: string;
  userId: number;
  employeeId?: number;
  name: string;
  email: string;
  role: Role;
  expiresInMilliseconds: number;
}

export interface UserProfileDto {
  userId: number;
  username: string;
  email: string;
  role: Role;
  enabled: boolean;
  employeeId?: number;
  employeeCode?: string;
  firstName?: string;
  lastName?: string;
  fullName?: string;
  departmentName?: string;
  designation?: string;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private apiUrl = `${environment.apiUrl}/auth`;
  private currentUserSubject = new BehaviorSubject<UserProfileDto | null>(this.getUserFromStorage());
  public currentUser$: Observable<UserProfileDto | null> = this.currentUserSubject.asObservable();

  constructor(private http: HttpClient, private router: Router) {
    if (this.isLoggedIn() && !this.currentUserSubject.value) {
      this.fetchCurrentUser().subscribe();
    }
  }

  private getUserFromStorage(): UserProfileDto | null {
    const token = localStorage.getItem('token');
    const role = localStorage.getItem('user_role') as Role;
    const username = localStorage.getItem('username');

    if (token && role && username) {
      return {
        userId: 0,
        username: username,
        email: `${username}@company.com`,
        role: role,
        enabled: true
      };
    }
    return null;
  }

  public login(credentials: { usernameOrEmail: string; password: string }): Observable<JwtAuthResponse> {
    return this.http.post<JwtAuthResponse>(`${this.apiUrl}/login`, credentials).pipe(
      tap((res: JwtAuthResponse) => {
        localStorage.setItem('token', res.accessToken);
        localStorage.setItem('user_role', res.role);
        localStorage.setItem('username', res.name || credentials.usernameOrEmail);

        const profile: UserProfileDto = {
          userId: res.userId,
          username: credentials.usernameOrEmail,
          email: res.email,
          role: res.role,
          enabled: true,
          employeeId: res.employeeId,
          fullName: res.name
        };

        this.currentUserSubject.next(profile);
      })
    );
  }

  public fetchCurrentUser(): Observable<UserProfileDto | null> {
    return this.http.get<UserProfileDto>(`${this.apiUrl}/me`).pipe(
      tap((profile) => {
        if (profile) {
          localStorage.setItem('user_role', profile.role);
          localStorage.setItem('username', profile.username);
          this.currentUserSubject.next(profile);
        }
      }),
      catchError(() => {
        return of(null);
      })
    );
  }

  public logout(): void {
    localStorage.removeItem('token');
    localStorage.removeItem('user_role');
    localStorage.removeItem('username');
    this.currentUserSubject.next(null);
    this.router.navigate(['/login']);
  }

  public isLoggedIn(): boolean {
    return !!localStorage.getItem('token');
  }

  public getUserRole(): Role | null {
    return localStorage.getItem('user_role') as Role | null;
  }

  public getCurrentUser(): UserProfileDto | null {
    return this.currentUserSubject.value;
  }
}
