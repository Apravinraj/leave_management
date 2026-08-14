import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ToastMessage, ToastService } from '../../../services/toast.service';
import { Observable } from 'rxjs';

@Component({
  selector: 'app-toast',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="toast-stack-container" *ngIf="toasts$ | async as toasts">
      <div *ngFor="let t of toasts" class="app-toast-item" [ngClass]="'toast-' + t.type">
        <div class="d-flex align-items-start gap-3">
          <i class="bi toast-icon" [ngClass]="getIcon(t.type)"></i>
          <div class="flex-grow-1">
            <h6 class="toast-title mb-0 font-heading fw-bold">{{ t.title }}</h6>
            <p class="toast-message mb-0 small text-secondary" *ngIf="t.message">{{ t.message }}</p>
          </div>
          <button (click)="removeToast(t.id)" class="toast-close-btn">
            <i class="bi bi-x"></i>
          </button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .toast-stack-container {
      position: fixed;
      bottom: 1.5rem;
      right: 1.5rem;
      z-index: 1200;
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
      max-width: 380px;
      width: 100%;
      pointer-events: none;
    }
    .app-toast-item {
      pointer-events: auto;
      background-color: var(--bg-surface);
      border: 1px solid var(--border-color);
      border-radius: var(--radius-md);
      box-shadow: var(--shadow-lg);
      padding: 1rem 1.25rem;
      animation: slideInRight 0.3s cubic-bezier(0.16, 1, 0.3, 1);
    }
    .toast-success { border-left: 4px solid var(--emerald-color); }
    .toast-error { border-left: 4px solid var(--danger-color); }
    .toast-warning { border-left: 4px solid var(--amber-color); }
    .toast-info { border-left: 4px solid var(--accent-color); }

    .toast-icon { font-size: 1.25rem; }
    .toast-success .toast-icon { color: var(--emerald-color); }
    .toast-error .toast-icon { color: var(--danger-color); }
    .toast-warning .toast-icon { color: var(--amber-color); }
    .toast-info .toast-icon { color: var(--accent-color); }

    .toast-title { color: var(--text-primary); font-size: 0.875rem; }
    .toast-message { color: var(--text-secondary); font-size: 0.8125rem; }
    .toast-close-btn {
      background: transparent;
      border: none;
      color: var(--text-tertiary);
      font-size: 1.2rem;
      cursor: pointer;
      line-height: 1;
      padding: 0;
      &:hover { color: var(--text-primary); }
    }

    @keyframes slideInRight {
      from { transform: translateX(100%); opacity: 0; }
      to { transform: translateX(0); opacity: 1; }
    }
  `]
})
export class ToastComponent implements OnInit {
  toasts$: Observable<ToastMessage[]>;

  constructor(private toastService: ToastService) {
    this.toasts$ = this.toastService.toasts$;
  }

  ngOnInit(): void {}

  getIcon(type: string): string {
    switch (type) {
      case 'success': return 'bi-check-circle-fill';
      case 'error': return 'bi-x-circle-fill';
      case 'warning': return 'bi-exclamation-triangle-fill';
      default: return 'bi-info-circle-fill';
    }
  }

  removeToast(id: string): void {
    this.toastService.remove(id);
  }
}
