import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-pagination',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="app-pagination d-flex align-items-center justify-content-between py-2 px-1">
      <span class="text-secondary small font-body">
        Showing <strong>{{ startItem }}</strong> to <strong>{{ endItem }}</strong> of <strong>{{ totalItems }}</strong> results
      </span>
      <div class="d-flex align-items-center gap-1">
        <button (click)="onPageClick(currentPage - 1)" [disabled]="currentPage <= 1" class="app-btn-page">
          <i class="bi bi-chevron-left"></i>
        </button>
        <button *ngFor="let page of pages" (click)="onPageClick(page)" [class.active]="page === currentPage" class="app-btn-page">
          {{ page }}
        </button>
        <button (click)="onPageClick(currentPage + 1)" [disabled]="currentPage >= totalPages" class="app-btn-page">
          <i class="bi bi-chevron-right"></i>
        </button>
      </div>
    </div>
  `,
  styles: [`
    .text-secondary { color: var(--text-secondary) !important; }
    .app-btn-page {
      background: var(--bg-surface);
      border: 1px solid var(--border-color);
      color: var(--text-primary);
      width: 32px;
      height: 32px;
      border-radius: var(--radius-sm);
      display: inline-flex;
      align-items: center;
      justify-content: center;
      font-size: 0.8125rem;
      font-weight: 500;
      cursor: pointer;
      transition: all 0.2s ease;
      &:hover:not(:disabled) {
        background: var(--bg-surface-hover);
        border-color: var(--border-color-hover);
      }
      &:disabled {
        opacity: 0.4;
        cursor: not-allowed;
      }
      &.active {
        background: var(--accent-color);
        color: #ffffff;
        border-color: var(--accent-color);
        font-weight: 700;
      }
    }
  `]
})
export class PaginationComponent {
  @Input() currentPage: number = 1;
  @Input() totalItems: number = 0;
  @Input() pageSize: number = 10;

  @Output() pageChange = new EventEmitter<number>();

  get totalPages(): number {
    return Math.ceil(this.totalItems / this.pageSize) || 1;
  }

  get startItem(): number {
    return this.totalItems === 0 ? 0 : (this.currentPage - 1) * this.pageSize + 1;
  }

  get endItem(): number {
    return Math.min(this.currentPage * this.pageSize, this.totalItems);
  }

  get pages(): number[] {
    const list: number[] = [];
    for (let i = 1; i <= this.totalPages; i++) {
      list.push(i);
    }
    return list;
  }

  onPageClick(page: number): void {
    if (page >= 1 && page <= this.totalPages && page !== this.currentPage) {
      this.pageChange.emit(page);
    }
  }
}
