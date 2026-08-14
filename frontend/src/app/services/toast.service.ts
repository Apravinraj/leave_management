import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

export type ToastType = 'success' | 'error' | 'warning' | 'info';

export interface ToastMessage {
  id: string;
  type: ToastType;
  title: string;
  message?: string;
  duration?: number;
}

@Injectable({
  providedIn: 'root'
})
export class ToastService {
  private toastsSubject = new BehaviorSubject<ToastMessage[]>([]);
  public toasts$: Observable<ToastMessage[]> = this.toastsSubject.asObservable();

  public show(type: ToastType, title: string, message?: string, duration: number = 4000): void {
    const id = 'toast-' + Date.now() + '-' + Math.random().toString(36).substr(2, 5);
    const toast: ToastMessage = { id, type, title, message, duration };

    const currentToasts = this.toastsSubject.value;
    this.toastsSubject.next([...currentToasts, toast]);

    if (duration > 0) {
      setTimeout(() => {
        this.remove(id);
      }, duration);
    }
  }

  public showSuccess(title: string, message?: string): void {
    this.show('success', title, message);
  }

  public showError(title: string, message?: string): void {
    this.show('error', title, message);
  }

  public showWarning(title: string, message?: string): void {
    this.show('warning', title, message);
  }

  public showInfo(title: string, message?: string): void {
    this.show('info', title, message);
  }

  public remove(id: string): void {
    const updated = this.toastsSubject.value.filter(t => t.id !== id);
    this.toastsSubject.next(updated);
  }
}
