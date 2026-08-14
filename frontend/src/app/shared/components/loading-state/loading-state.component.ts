import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-loading-state',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="app-loading-container py-5 text-center" *ngIf="type === 'spinner'">
      <div class="spinner-border" role="status" style="color: var(--accent-color); width: 2.75rem; height: 2.75rem;">
        <span class="visually-hidden">Loading...</span>
      </div>
      <p class="mt-3 text-secondary font-body small fw-medium" *ngIf="message">{{ message }}</p>
    </div>

    <div class="skeleton-wrapper py-3" *ngIf="type === 'skeleton'">
      <div class="skeleton-row mb-3" *ngFor="let r of skeletonRows">
        <div class="skeleton-pulse" style="height: 48px; border-radius: var(--radius-md);"></div>
      </div>
    </div>
  `,
  styles: [`
    .text-secondary {
      color: var(--text-secondary) !important;
    }
    .skeleton-pulse {
      background: linear-gradient(90deg, var(--bg-surface-hover) 25%, var(--bg-surface-active) 50%, var(--bg-surface-hover) 75%);
      background-size: 200% 100%;
      animation: skeleton-loading 1.5s infinite;
    }
    @keyframes skeleton-loading {
      0% { background-position: 200% 0; }
      100% { background-position: -200% 0; }
    }
  `]
})
export class LoadingStateComponent {
  @Input() message: string = 'Loading data...';
  @Input() type: 'spinner' | 'skeleton' = 'spinner';
  @Input() rows: number = 4;

  get skeletonRows(): number[] {
    return Array.from({ length: this.rows });
  }
}
