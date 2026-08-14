import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-empty-state',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="app-empty-state text-center py-5 px-4 my-3">
      <div class="empty-icon-wrapper mb-3">
        <i class="bi" [ngClass]="icon"></i>
      </div>
      <h4 class="fw-bold mb-2">{{ title }}</h4>
      <p class="text-secondary mb-4 mx-auto" style="max-width: 420px; font-size: 0.9rem;">
        {{ description }}
      </p>
      <button *ngIf="actionLabel" (click)="onActionClick()" class="app-btn app-btn-primary">
        <i *ngIf="actionIcon" class="bi" [ngClass]="actionIcon"></i>
        <span>{{ actionLabel }}</span>
      </button>
    </div>
  `,
  styles: [`
    .app-empty-state {
      background-color: var(--bg-surface);
      border: 1px dashed var(--border-color);
      border-radius: var(--radius-lg);
    }
    .empty-icon-wrapper {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 72px;
      height: 72px;
      border-radius: 50%;
      background-color: var(--bg-surface-hover);
      color: var(--accent-color);
      font-size: 2rem;
    }
    .text-secondary {
      color: var(--text-secondary) !important;
    }
  `]
})
export class EmptyStateComponent {
  @Input() icon: string = 'bi-inbox-fill';
  @Input() title: string = 'No Data Found';
  @Input() description: string = 'There are currently no items to display in this list.';
  @Input() actionLabel?: string;
  @Input() actionIcon?: string = 'bi-plus-lg';

  @Output() action = new EventEmitter<void>();

  onActionClick(): void {
    this.action.emit();
  }
}
