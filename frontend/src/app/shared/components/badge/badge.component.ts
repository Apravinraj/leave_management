import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

export type BadgeType = 'emerald' | 'coral' | 'amber' | 'purple' | 'danger' | 'secondary' | 'success' | 'warning' | 'info';
export type BadgeVariant = 'subtle' | 'solid' | 'outline';

@Component({
  selector: 'app-badge',
  standalone: true,
  imports: [CommonModule],
  template: `
    <span class="app-badge" [ngClass]="[typeClass, variantClass]">
      <ng-content></ng-content>
    </span>
  `,
  styles: [`
    .app-badge {
      display: inline-flex;
      align-items: center;
      gap: 0.35rem;
      padding: 0.25rem 0.625rem;
      border-radius: 9999px;
      font-size: 0.75rem;
      font-weight: 600;
      line-height: 1;
      font-family: var(--font-body);
      letter-spacing: 0.01em;
      transition: all 0.2s ease;
    }

    /* Subtle Variants */
    .badge-subtle-emerald, .badge-subtle-success { background: var(--emerald-light); color: var(--emerald-color); border: 1px solid rgba(16, 185, 129, 0.25); }
    .badge-subtle-coral { background: var(--accent-light); color: var(--accent-color); border: 1px solid rgba(249, 115, 22, 0.25); }
    .badge-subtle-amber, .badge-subtle-warning { background: var(--amber-light); color: var(--amber-color); border: 1px solid rgba(217, 119, 6, 0.25); }
    .badge-subtle-purple { background: var(--purple-light); color: var(--purple-color); border: 1px solid rgba(147, 51, 234, 0.25); }
    .badge-subtle-danger, .badge-subtle-info { background: var(--danger-light); color: var(--danger-color); border: 1px solid rgba(239, 68, 68, 0.25); }
    .badge-subtle-secondary { background: var(--bg-surface-hover); color: var(--text-secondary); border: 1px solid var(--border-color); }

    /* Solid Variants */
    .badge-solid-emerald, .badge-solid-success { background: var(--emerald-color); color: #ffffff; }
    .badge-solid-coral { background: var(--accent-color); color: #ffffff; }
    .badge-solid-amber, .badge-solid-warning { background: var(--amber-color); color: #ffffff; }
    .badge-solid-purple { background: var(--purple-color); color: #ffffff; }
    .badge-solid-danger { background: var(--danger-color); color: #ffffff; }
    .badge-solid-secondary { background: var(--text-secondary); color: #ffffff; }

    /* Outline Variants */
    .badge-outline-emerald, .badge-outline-success { background: transparent; color: var(--emerald-color); border: 1px solid var(--emerald-color); }
    .badge-outline-coral { background: transparent; color: var(--accent-color); border: 1px solid var(--accent-color); }
    .badge-outline-amber, .badge-outline-warning { background: transparent; color: var(--amber-color); border: 1px solid var(--amber-color); }
    .badge-outline-purple { background: transparent; color: var(--purple-color); border: 1px solid var(--purple-color); }
    .badge-outline-danger { background: transparent; color: var(--danger-color); border: 1px solid var(--danger-color); }
    .badge-outline-secondary { background: transparent; color: var(--text-secondary); border: 1px solid var(--border-color); }
  `]
})
export class BadgeComponent {
  @Input() type: BadgeType = 'coral';
  @Input() variant: BadgeVariant = 'subtle';

  get typeClass(): string {
    return `badge-${this.variant}-${this.type}`;
  }

  get variantClass(): string {
    return `variant-${this.variant}`;
  }
}
