import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { LeaveBalanceDto, LeaveService, LeaveTypeDto } from '../../services/leave.service';
import { ToastService } from '../../services/toast.service';
import { PageHeaderComponent, Breadcrumb } from '../../shared/components/page-header/page-header.component';
import { BadgeComponent } from '../../shared/components/badge/badge.component';
import { LoadingStateComponent } from '../../shared/components/loading-state/loading-state.component';
import { ConfirmDialogComponent } from '../../shared/components/confirm-dialog/confirm-dialog.component';

@Component({
  selector: 'app-apply-leave',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterModule,
    PageHeaderComponent,
    BadgeComponent,
    LoadingStateComponent,
    ConfirmDialogComponent
  ],
  templateUrl: './apply-leave.component.html',
  styleUrls: ['./apply-leave.component.scss']
})
export class ApplyLeaveComponent implements OnInit {
  leaveForm: FormGroup;
  leaveTypes: LeaveTypeDto[] = [];
  leaveBalances: LeaveBalanceDto[] = [];
  loading = true;
  submitting = false;
  submitted = false;
  showConfirmModal = false;

  todayStr: string = new Date().toISOString().split('T')[0];

  calculatedDays = 0;
  selectedBalance: LeaveBalanceDto | null = null;
  remainingBalance = 0;
  dateError = '';
  balanceError = '';

  breadcrumbs: Breadcrumb[] = [
    { label: 'Dashboard', route: '/dashboard' },
    { label: 'Employee Portal', route: '/employee' },
    { label: 'Apply for Leave' }
  ];

  constructor(
    private fb: FormBuilder,
    private leaveService: LeaveService,
    private toastService: ToastService,
    private router: Router
  ) {
    this.leaveForm = this.fb.group({
      leaveTypeId: ['', [Validators.required]],
      startDate: [this.todayStr, [Validators.required]],
      endDate: [this.todayStr, [Validators.required]],
      reason: ['', [Validators.required, Validators.minLength(5), Validators.maxLength(500)]]
    });
  }

  ngOnInit(): void {
    this.loadTypesAndBalances();

    // Listen for form value changes to recalculate days & balances live
    this.leaveForm.valueChanges.subscribe(() => {
      this.recalculate();
    });
  }

  loadTypesAndBalances(): void {
    this.loading = true;
    this.leaveService.getLeaveTypes().subscribe({
      next: (types) => {
        this.leaveTypes = types;
        this.leaveService.getLeaveBalances().subscribe({
          next: (balances) => {
            this.leaveBalances = balances;
            if (this.leaveTypes.length > 0) {
              this.leaveForm.patchValue({ leaveTypeId: this.leaveTypes[0].id }, { emitEvent: true });
            }
            this.loading = false;
            this.recalculate();
          },
          error: () => {
            this.loading = false;
          }
        });
      },
      error: () => {
        this.loading = false;
        this.toastService.showError('Connection Error', 'Unable to fetch leave categories.');
      }
    });
  }

  recalculate(): void {
    this.dateError = '';
    this.balanceError = '';
    this.calculatedDays = 0;
    this.selectedBalance = null;
    this.remainingBalance = 0;

    const { leaveTypeId, startDate, endDate } = this.leaveForm.value;

    if (leaveTypeId && this.leaveBalances.length > 0) {
      const found = this.leaveBalances.find(b => b.leaveTypeId === Number(leaveTypeId));
      if (found) {
        this.selectedBalance = found;
      }
    }

    if (startDate && endDate) {
      const start = new Date(startDate);
      const end = new Date(endDate);
      const today = new Date(this.todayStr);

      if (start < today) {
        this.dateError = 'Start date cannot be in the past.';
        return;
      }

      if (end < start) {
        this.dateError = 'End date cannot be before start date.';
        return;
      }

      let workingDays = 0;
      const current = new Date(start);
      while (current <= end) {
        const day = current.getDay(); // 0 = Sunday, 6 = Saturday
        if (day !== 0 && day !== 6) {
          workingDays++;
        }
        current.setDate(current.getDate() + 1);
      }
      this.calculatedDays = workingDays;

      if (this.calculatedDays === 0) {
        this.dateError = 'Selected date range consists only of weekends (Saturday & Sunday). Please select valid working days.';
        return;
      }

      if (this.selectedBalance) {
        this.remainingBalance = this.selectedBalance.availableDays - this.calculatedDays;
        if (this.remainingBalance < 0) {
          this.balanceError = `Insufficient balance. Available: ${this.selectedBalance.availableDays} day(s), Requested: ${this.calculatedDays} day(s).`;
        }
      }
    }
  }

  onFormSubmit(): void {
    this.submitted = true;
    this.recalculate();

    if (this.leaveForm.valid && !this.dateError && !this.balanceError && this.calculatedDays > 0) {
      this.showConfirmModal = true;
    }
  }

  onConfirmSubmit(): void {
    this.showConfirmModal = false;
    this.submitting = true;

    const payload = this.leaveForm.value;
    this.leaveService.applyLeave(payload).subscribe({
      next: (res) => {
        this.submitting = false;
        this.toastService.showSuccess(
          'Leave Application Submitted',
          `Your application for ${res.numberOfDays} day(s) of ${res.leaveTypeName} is currently PENDING approval.`
        );
        this.router.navigate(['/employee/leave-history']);
      },
      error: (err) => {
        this.submitting = false;
        const msg = err.error?.message || 'Failed to submit leave application.';
        this.toastService.showError('Application Failed', msg);
      }
    });
  }

  onCancelModal(): void {
    this.showConfirmModal = false;
  }
}
