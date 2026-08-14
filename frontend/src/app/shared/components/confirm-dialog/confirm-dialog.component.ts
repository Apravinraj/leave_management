import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-confirm-dialog',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div *ngIf="isOpen" class="confirm-backdrop" (click)="onCancel()">
      <div class="confirm-card" (click)="$event.stopPropagation()">
        <div class="confirm-icon-wrapper" [ngClass]="iconClass">
          <i class="bi" [ngClass]="icon"></i>
        </div>
        <h4 class="fw-bold mb-2">{{ title }}</h4>
        <p class="text-secondary small mb-4">{{ message }}</p>
        <div class="d-flex align-items-center justify-content-end gap-2">
          <button (click)="onCancel()" class="app-btn app-btn-secondary">
            {{ cancelLabel }}
          </button>
          <button (click)="onConfirm()" class="app-btn" [ngClass]="btnClass">
            {{ confirmLabel }}
          </button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .confirm-backdrop {
      position: fixed;
      top: 0;
      left: 0;
      width: 100vw;
      height: 100vh;
      background: rgba(0, 0, 0, 0.6);
      backdrop-filter: blur(4px);
      z-index: 1100;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 1rem;
    }
    .confirm-card {
      background-color: var(--bg-surface);
      border: 1px solid var(--border-color);
      border-radius: var(--radius-lg);
      box-shadow: var(--shadow-lg);
      width: 100%;
      max-width: 440px;
      padding: 1.75rem;
      text-align: center;
    }
    .confirm-icon-wrapper {
      width: 56px;
      height: 56px;
      border-radius: 50%;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      font-size: 1.5rem;
      margin-bottom: 1rem;
    }
    .icon-danger { background: var(--danger-light); color: var(--danger-color); }
    .icon-warning { background: var(--amber-light); color: var(--amber-color); }
    .icon-primary { background: var(--accent-light); color: var(--accent-color); }
    .text-secondary { color: var(--text-secondary) !important; }
  `]
})
export class ConfirmDialogComponent {
  @Input() isOpen: boolean = false;
  @Input() title: string = 'Are you sure?';
  @Input() message: string = 'This action cannot be undone. Please confirm to proceed.';
  @Input() confirmLabel: string = 'Confirm';
  @Input() cancelLabel: string = 'Cancel';
  @Input() type: 'danger' | 'warning' | 'primary' = 'danger';

  @Output() confirm = new EventEmitter<void>();
  @Output() cancel = new EventEmitter<void>();

  get icon(): string {
    return this.type === 'danger' ? 'bi-exclamation-triangle-fill' : (this.type === 'warning' ? 'bi-exclamation-diamond-fill' : 'bi-question-circle-fill');
  }

  get iconClass(): string {
    return `icon-${this.type}`;
  }

  get btnClass(): string {
    return this.type === 'danger' ? 'app-btn-danger' : (this.type === 'warning' ? 'app-btn-amber' : 'app-btn-primary');
  }

  onConfirm(): void {
    this.confirm.emit();
  }

  onCancel(): void {
    this.cancel.emit();
  }
}
