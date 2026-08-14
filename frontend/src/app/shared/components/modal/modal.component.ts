import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-modal',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div *ngIf="isOpen" class="app-modal-backdrop" (click)="onBackdropClick($event)">
      <div class="app-modal-dialog" [ngClass]="sizeClass" (click)="$event.stopPropagation()">
        <!-- Header -->
        <div class="app-modal-header d-flex align-items-center justify-content-between">
          <h5 class="app-modal-title mb-0 fw-bold">{{ title }}</h5>
          <button (click)="onClose()" class="app-btn-icon">
            <i class="bi bi-x-lg"></i>
          </button>
        </div>

        <!-- Body -->
        <div class="app-modal-body">
          <ng-content></ng-content>
        </div>

        <!-- Footer -->
        <div class="app-modal-footer d-flex align-items-center justify-content-end gap-2" *ngIf="hasFooter">
          <ng-content select="[modal-footer]"></ng-content>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .app-modal-backdrop {
      position: fixed;
      top: 0;
      left: 0;
      width: 100vw;
      height: 100vh;
      background: rgba(0, 0, 0, 0.55);
      backdrop-filter: blur(4px);
      z-index: 1050;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 1rem;
      animation: fadeIn 0.2s ease-out;
    }
    .app-modal-dialog {
      background-color: var(--bg-surface);
      border: 1px solid var(--border-color);
      border-radius: var(--radius-lg);
      box-shadow: var(--shadow-lg);
      width: 100%;
      max-height: 90vh;
      display: flex;
      flex-direction: column;
      animation: slideUp 0.25s cubic-bezier(0.16, 1, 0.3, 1);
    }
    .size-sm { max-width: 420px; }
    .size-md { max-width: 560px; }
    .size-lg { max-width: 780px; }
    .size-xl { max-width: 1000px; }

    .app-modal-header {
      padding: 1.25rem 1.5rem;
      border-bottom: 1px solid var(--border-color);
    }
    .app-modal-title {
      font-family: var(--font-heading);
      color: var(--text-primary);
    }
    .app-modal-body {
      padding: 1.5rem;
      overflow-y: auto;
    }
    .app-modal-footer {
      padding: 1rem 1.5rem;
      border-top: 1px solid var(--border-color);
      background-color: var(--bg-surface-hover);
      border-bottom-left-radius: var(--radius-lg);
      border-bottom-right-radius: var(--radius-lg);
    }
    .app-btn-icon {
      background: transparent;
      border: none;
      color: var(--text-secondary);
      font-size: 1.1rem;
      cursor: pointer;
      padding: 0.25rem 0.5rem;
      border-radius: var(--radius-sm);
      &:hover { color: var(--text-primary); background: var(--bg-surface-hover); }
    }
    @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
    @keyframes slideUp { from { transform: translateY(20px); opacity: 0; } to { transform: translateY(0); opacity: 1; } }
  `]
})
export class ModalComponent {
  @Input() isOpen: boolean = false;
  @Input() title: string = '';
  @Input() size: 'sm' | 'md' | 'lg' | 'xl' = 'md';
  @Input() hasFooter: boolean = true;
  @Output() close = new EventEmitter<void>();

  get sizeClass(): string {
    return `size-${this.size}`;
  }

  onClose(): void {
    this.close.emit();
  }

  onBackdropClick(event: MouseEvent): void {
    this.close.emit();
  }
}
