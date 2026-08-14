import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import { environment } from '../../environments/environment';

export interface NotificationDto {
  id: number;
  title: string;
  message: string;
  type: 'LEAVE_SUBMITTED' | 'LEAVE_APPROVAL' | 'LEAVE_REJECTION' | 'LEAVE_CANCELLED' | 'NEW_TEAM_LEAVE_REQUEST' | 'ACCOUNT_EVENT' | 'SYSTEM';
  isRead: boolean;
  createdAt: string;
}

export interface NotificationCountDto {
  unreadCount: number;
}

@Injectable({
  providedIn: 'root'
})
export class NotificationService {
  private apiUrl = `${environment.apiUrl}/notifications`;
  
  private unreadCountSubject = new BehaviorSubject<number>(0);
  public unreadCount$ = this.unreadCountSubject.asObservable();

  constructor(private http: HttpClient) {}

  public fetchUnreadCount(): Observable<NotificationCountDto> {
    return this.http.get<NotificationCountDto>(`${this.apiUrl}/unread-count`).pipe(
      tap(res => this.unreadCountSubject.next(res.unreadCount))
    );
  }

  public getUserNotifications(): Observable<NotificationDto[]> {
    return this.http.get<NotificationDto[]>(`${this.apiUrl}`).pipe(
      tap(() => this.fetchUnreadCount().subscribe())
    );
  }

  public markAsRead(id: number): Observable<NotificationDto> {
    return this.http.put<NotificationDto>(`${this.apiUrl}/${id}/read`, {}).pipe(
      tap(() => this.fetchUnreadCount().subscribe())
    );
  }

  public markAllAsRead(): Observable<void> {
    return this.http.put<void>(`${this.apiUrl}/read-all`, {}).pipe(
      tap(() => this.unreadCountSubject.next(0))
    );
  }
}
