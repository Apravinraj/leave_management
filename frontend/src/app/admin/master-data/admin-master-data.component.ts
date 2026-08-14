import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { AdminMasterDataService } from '../../services/admin-master-data.service';
import { DepartmentDto } from '../../services/admin-employee.service';
import { LeaveTypeDto } from '../../services/leave.service';
import { ToastService } from '../../services/toast.service';
import { PageHeaderComponent, Breadcrumb } from '../../shared/components/page-header/page-header.component';
import { BadgeComponent } from '../../shared/components/badge/badge.component';
import { LoadingStateComponent } from '../../shared/components/loading-state/loading-state.component';
import { EmptyStateComponent } from '../../shared/components/empty-state/empty-state.component';
import { ModalComponent } from '../../shared/components/modal/modal.component';
import { ConfirmDialogComponent } from '../../shared/components/confirm-dialog/confirm-dialog.component';

@Component({
  selector: 'app-admin-master-data',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    RouterModule,
    PageHeaderComponent,
    BadgeComponent,
    LoadingStateComponent,
    EmptyStateComponent,
    ModalComponent,
    ConfirmDialogComponent
  ],
  templateUrl: './admin-master-data.component.html',
  styleUrls: ['./admin-master-data.component.scss']
})
export class AdminMasterDataComponent implements OnInit {
  activeTab: 'DEPARTMENTS' | 'LEAVE_TYPES' = 'DEPARTMENTS';

  departments: DepartmentDto[] = [];
  filteredDepartments: DepartmentDto[] = [];
  deptSearch = '';

  leaveTypes: LeaveTypeDto[] = [];
  filteredLeaveTypes: LeaveTypeDto[] = [];
  leaveTypeSearch = '';

  loading = true;
  saving = false;

  // Department Modal State
  showDeptModal = false;
  editingDept: DepartmentDto | null = null;
  deptForm: FormGroup;
  deptSubmitted = false;

  // Leave Type Modal State
  showLeaveTypeModal = false;
  editingLeaveType: LeaveTypeDto | null = null;
  leaveTypeForm: FormGroup;
  leaveTypeSubmitted = false;

  // Status Toggle Confirmation Dialog State
  showStatusModal = false;
  itemToToggle: { type: 'DEPT' | 'LEAVE_TYPE'; item: DepartmentDto | LeaveTypeDto } | null = null;

  breadcrumbs: Breadcrumb[] = [
    { label: 'Dashboard', route: '/dashboard' },
    { label: 'Admin Console', route: '/admin' },
    { label: 'Master Data Management' }
  ];

  constructor(
    private fb: FormBuilder,
    private masterDataService: AdminMasterDataService,
    private toastService: ToastService
  ) {
    this.deptForm = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(100)]],
      description: ['', [Validators.maxLength(500)]],
      status: ['ACTIVE', [Validators.required]]
    });

    this.leaveTypeForm = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(100)]],
      description: ['', [Validators.maxLength(500)]],
      annualAllocation: [14, [Validators.required, Validators.min(0)]],
      carryForwardAllowed: [false, [Validators.required]],
      maxCarryForwardDays: [0, [Validators.min(0)]],
      status: ['ACTIVE', [Validators.required]]
    });
  }

  ngOnInit(): void {
    this.loadAllData();
  }

  loadAllData(): void {
    this.loading = true;
    this.masterDataService.getAllDepartments().subscribe({
      next: (depts) => {
        this.departments = depts;
        this.applyDeptFilter();

        this.masterDataService.getAllLeaveTypes().subscribe({
          next: (lts) => {
            this.leaveTypes = lts;
            this.applyLeaveTypeFilter();
            this.loading = false;
          },
          error: () => this.loading = false
        });
      },
      error: () => this.loading = false
    });
  }

  applyDeptFilter(): void {
    if (!this.deptSearch.trim()) {
      this.filteredDepartments = [...this.departments];
      return;
    }
    const q = this.deptSearch.toLowerCase().trim();
    this.filteredDepartments = this.departments.filter(d =>
      d.name.toLowerCase().includes(q) || (d.description || '').toLowerCase().includes(q)
    );
  }

  applyLeaveTypeFilter(): void {
    if (!this.leaveTypeSearch.trim()) {
      this.filteredLeaveTypes = [...this.leaveTypes];
      return;
    }
    const q = this.leaveTypeSearch.toLowerCase().trim();
    this.filteredLeaveTypes = this.leaveTypes.filter(lt =>
      lt.name.toLowerCase().includes(q) || (lt.description || '').toLowerCase().includes(q)
    );
  }

  // ---------------------------------------------------------------------------
  // DEPARTMENT CRUD ACTIONS
  // ---------------------------------------------------------------------------

  openAddDeptModal(): void {
    this.editingDept = null;
    this.deptSubmitted = false;
    this.deptForm.reset({
      name: '',
      description: '',
      status: 'ACTIVE'
    });
    this.showDeptModal = true;
  }

  openEditDeptModal(dept: DepartmentDto): void {
    this.editingDept = dept;
    this.deptSubmitted = false;
    this.deptForm.patchValue({
      name: dept.name,
      description: dept.description || '',
      status: dept.status
    });
    this.showDeptModal = true;
  }

  submitDeptForm(): void {
    this.deptSubmitted = true;
    if (this.deptForm.invalid || this.saving) return;

    this.saving = true;
    const payload = this.deptForm.value;

    if (this.editingDept) {
      this.masterDataService.updateDepartment(this.editingDept.id, payload).subscribe({
        next: (updated) => {
          this.saving = false;
          this.showDeptModal = false;
          this.toastService.showSuccess('Department Updated', `Department '${updated.name}' has been updated.`);
          this.loadAllData();
        },
        error: (err) => {
          this.saving = false;
          this.toastService.showError('Update Failed', err.error?.message || 'Failed to update department.');
        }
      });
    } else {
      this.masterDataService.createDepartment(payload).subscribe({
        next: (created) => {
          this.saving = false;
          this.showDeptModal = false;
          this.toastService.showSuccess('Department Created', `Department '${created.name}' created successfully.`);
          this.loadAllData();
        },
        error: (err) => {
          this.saving = false;
          this.toastService.showError('Creation Failed', err.error?.message || 'Failed to create department.');
        }
      });
    }
  }

  // ---------------------------------------------------------------------------
  // LEAVE TYPE CRUD ACTIONS
  // ---------------------------------------------------------------------------

  openAddLeaveTypeModal(): void {
    this.editingLeaveType = null;
    this.leaveTypeSubmitted = false;
    this.leaveTypeForm.reset({
      name: '',
      description: '',
      annualAllocation: 14,
      carryForwardAllowed: false,
      maxCarryForwardDays: 0,
      status: 'ACTIVE'
    });
    this.showLeaveTypeModal = true;
  }

  openEditLeaveTypeModal(lt: LeaveTypeDto): void {
    this.editingLeaveType = lt;
    this.leaveTypeSubmitted = false;
    this.leaveTypeForm.patchValue({
      name: lt.name,
      description: lt.description || '',
      annualAllocation: lt.annualAllocation,
      carryForwardAllowed: lt.carryForwardAllowed,
      maxCarryForwardDays: lt.maxCarryForwardDays || 0,
      status: lt.status
    });
    this.showLeaveTypeModal = true;
  }

  submitLeaveTypeForm(): void {
    this.leaveTypeSubmitted = true;
    if (this.leaveTypeForm.invalid || this.saving) return;

    this.saving = true;
    const payload = this.leaveTypeForm.value;

    if (this.editingLeaveType) {
      this.masterDataService.updateLeaveType(this.editingLeaveType.id, payload).subscribe({
        next: (updated) => {
          this.saving = false;
          this.showLeaveTypeModal = false;
          this.toastService.showSuccess('Leave Type Updated', `Leave Type '${updated.name}' updated successfully.`);
          this.loadAllData();
        },
        error: (err) => {
          this.saving = false;
          this.toastService.showError('Update Failed', err.error?.message || 'Failed to update leave type.');
        }
      });
    } else {
      this.masterDataService.createLeaveType(payload).subscribe({
        next: (created) => {
          this.saving = false;
          this.showLeaveTypeModal = false;
          this.toastService.showSuccess('Leave Type Created', `Leave Type '${created.name}' created successfully.`);
          this.loadAllData();
        },
        error: (err) => {
          this.saving = false;
          this.toastService.showError('Creation Failed', err.error?.message || 'Failed to create leave type.');
        }
      });
    }
  }

  // ---------------------------------------------------------------------------
  // STATUS TOGGLE CONFIRMATION
  // ---------------------------------------------------------------------------

  openStatusToggleModal(type: 'DEPT' | 'LEAVE_TYPE', item: DepartmentDto | LeaveTypeDto): void {
    this.itemToToggle = { type, item };
    this.showStatusModal = true;
  }

  confirmStatusToggle(): void {
    if (!this.itemToToggle || this.saving) return;

    this.saving = true;
    const { type, item } = this.itemToToggle;

    if (type === 'DEPT') {
      this.masterDataService.toggleDepartmentStatus(item.id).subscribe({
        next: (updated) => {
          this.saving = false;
          this.showStatusModal = false;
          this.itemToToggle = null;
          this.toastService.showSuccess('Status Updated', `Department '${updated.name}' is now ${updated.status}.`);
          this.loadAllData();
        },
        error: (err) => {
          this.saving = false;
          this.showStatusModal = false;
          this.toastService.showError('Action Failed', err.error?.message || 'Failed to toggle department status.');
        }
      });
    } else {
      this.masterDataService.toggleLeaveTypeStatus(item.id).subscribe({
        next: (updated) => {
          this.saving = false;
          this.showStatusModal = false;
          this.itemToToggle = null;
          this.toastService.showSuccess('Status Updated', `Leave Type '${updated.name}' is now ${updated.status}.`);
          this.loadAllData();
        },
        error: (err) => {
          this.saving = false;
          this.showStatusModal = false;
          this.toastService.showError('Action Failed', err.error?.message || 'Failed to toggle leave type status.');
        }
      });
    }
  }

  closeModal(modal: string): void {
    if (modal === 'dept') this.showDeptModal = false;
    if (modal === 'leaveType') this.showLeaveTypeModal = false;
    if (modal === 'status') this.showStatusModal = false;
  }
}
