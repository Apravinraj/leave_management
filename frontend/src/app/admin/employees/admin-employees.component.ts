import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { AdminEmployeeDetailDto, AdminEmployeeService, DepartmentDto, ManagerOptionDto } from '../../services/admin-employee.service';
import { Role } from '../../models/role.enum';
import { ToastService } from '../../services/toast.service';
import { PageHeaderComponent, Breadcrumb } from '../../shared/components/page-header/page-header.component';
import { BadgeComponent } from '../../shared/components/badge/badge.component';
import { LoadingStateComponent } from '../../shared/components/loading-state/loading-state.component';
import { EmptyStateComponent } from '../../shared/components/empty-state/empty-state.component';
import { PaginationComponent } from '../../shared/components/pagination/pagination.component';
import { ModalComponent } from '../../shared/components/modal/modal.component';
import { ConfirmDialogComponent } from '../../shared/components/confirm-dialog/confirm-dialog.component';

@Component({
  selector: 'app-admin-employees',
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
    PaginationComponent,
    ModalComponent,
    ConfirmDialogComponent
  ],
  templateUrl: './admin-employees.component.html',
  styleUrls: ['./admin-employees.component.scss']
})
export class AdminEmployeesComponent implements OnInit {
  employees: AdminEmployeeDetailDto[] = [];
  filteredEmployees: AdminEmployeeDetailDto[] = [];
  departments: DepartmentDto[] = [];
  managers: ManagerOptionDto[] = [];
  loading = true;

  // Filters & Search
  searchTerm = '';
  departmentFilter = 'ALL';
  statusFilter = 'ALL';
  roleFilter = 'ALL';
  sortBy = 'name';
  sortOrder: 'asc' | 'desc' = 'asc';

  // Pagination
  currentPage = 1;
  pageSize = 8;

  // Modals state
  showAddModal = false;
  showEditModal = false;
  showDetailsModal = false;
  showBalanceModal = false;
  showCredentialsModal = false;
  showStatusConfirmModal = false;

  addForm: FormGroup;
  editForm: FormGroup;
  addSubmitted = false;
  editSubmitted = false;
  saving = false;

  selectedEmployee: AdminEmployeeDetailDto | null = null;
  createdCredentials: { username: string; email: string; initialPassword?: string } | null = null;

  availableRoles = Object.values(Role);

  breadcrumbs: Breadcrumb[] = [
    { label: 'Dashboard', route: '/dashboard' },
    { label: 'Admin Console', route: '/admin' },
    { label: 'Employee Management' }
  ];

  constructor(
    private fb: FormBuilder,
    private adminService: AdminEmployeeService,
    private toastService: ToastService
  ) {
    this.addForm = this.fb.group({
      employeeCode: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(20)]],
      firstName: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(50)]],
      lastName: ['', [Validators.required, Validators.maxLength(50)]],
      email: ['', [Validators.required, Validators.email]],
      phone: [''],
      dateOfBirth: [''],
      joiningDate: [new Date().toISOString().split('T')[0]],
      departmentId: ['', [Validators.required]],
      designation: ['Software Engineer'],
      managerId: [''],
      role: [Role.EMPLOYEE, [Validators.required]],
      password: ['employee123', [Validators.required, Validators.minLength(6)]]
    });

    this.editForm = this.fb.group({
      firstName: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(50)]],
      lastName: ['', [Validators.required, Validators.maxLength(50)]],
      phone: [''],
      dateOfBirth: [''],
      joiningDate: [''],
      departmentId: ['', [Validators.required]],
      designation: [''],
      managerId: [''],
      role: [Role.EMPLOYEE, [Validators.required]],
      status: ['ACTIVE', [Validators.required]]
    });
  }

  ngOnInit(): void {
    this.loadMeta();
    this.loadEmployees();
  }

  loadMeta(): void {
    this.adminService.getDepartments().subscribe({
      next: (deps) => this.departments = deps
    });
    this.adminService.getManagers().subscribe({
      next: (mgrs) => this.managers = mgrs
    });
  }

  loadEmployees(): void {
    this.loading = true;
    this.adminService.getAllEmployees().subscribe({
      next: (data) => {
        this.employees = data;
        this.applyFilters();
        this.loading = false;
      },
      error: (err) => {
        this.loading = false;
        this.toastService.showError('Error Loading Employees', err.error?.message || 'Unable to fetch employee list.');
      }
    });
  }

  applyFilters(): void {
    this.currentPage = 1;

    let result = this.employees.filter(e => {
      // 1. Department Filter
      if (this.departmentFilter !== 'ALL' && e.departmentId !== Number(this.departmentFilter)) {
        return false;
      }
      // 2. Status Filter
      if (this.statusFilter !== 'ALL' && e.status !== this.statusFilter) {
        return false;
      }
      // 3. Role Filter
      if (this.roleFilter !== 'ALL' && e.role !== this.roleFilter) {
        return false;
      }
      // 4. Search Bar
      if (this.searchTerm.trim()) {
        const query = this.searchTerm.toLowerCase().trim();
        const matchesName = e.fullName.toLowerCase().includes(query);
        const matchesCode = e.employeeCode.toLowerCase().includes(query);
        const matchesEmail = e.email.toLowerCase().includes(query);
        const matchesDesignation = (e.designation || '').toLowerCase().includes(query);
        return matchesName || matchesCode || matchesEmail || matchesDesignation;
      }
      return true;
    });

    // Sort Result
    result.sort((a, b) => {
      let comp = 0;
      if (this.sortBy === 'name') {
        comp = a.fullName.localeCompare(b.fullName);
      } else if (this.sortBy === 'code') {
        comp = a.employeeCode.localeCompare(b.employeeCode);
      } else if (this.sortBy === 'department') {
        comp = (a.departmentName || '').localeCompare(b.departmentName || '');
      } else if (this.sortBy === 'joiningDate') {
        comp = (a.joiningDate || '').localeCompare(b.joiningDate || '');
      }
      return this.sortOrder === 'asc' ? comp : -comp;
    });

    this.filteredRequests = result;
  }

  // Alias for binding
  get filteredRequests(): AdminEmployeeDetailDto[] {
    return this.filteredEmployees;
  }
  set filteredRequests(val: AdminEmployeeDetailDto[]) {
    this.filteredEmployees = val;
  }

  get paginatedEmployees(): AdminEmployeeDetailDto[] {
    const start = (this.currentPage - 1) * this.pageSize;
    return this.filteredEmployees.slice(start, start + this.pageSize);
  }

  onPageChange(page: number): void {
    this.currentPage = page;
  }

  toggleSort(field: string): void {
    if (this.sortBy === field) {
      this.sortOrder = this.sortOrder === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortBy = field;
      this.sortOrder = 'asc';
    }
    this.applyFilters();
  }

  // 1. ADD EMPLOYEE
  openAddModal(): void {
    this.addSubmitted = false;
    this.addForm.reset({
      employeeCode: 'EMP00' + (this.employees.length + 1),
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
      dateOfBirth: '',
      joiningDate: new Date().toISOString().split('T')[0],
      departmentId: this.departments.length > 0 ? this.departments[0].id : '',
      designation: 'Staff Member',
      managerId: '',
      role: Role.EMPLOYEE,
      password: 'employee123'
    });
    this.showAddModal = true;
  }

  submitAdd(): void {
    this.addSubmitted = true;
    if (this.addForm.valid && !this.saving) {
      this.saving = true;
      const val = this.addForm.value;

      this.adminService.createEmployee(val).subscribe({
        next: (created) => {
          this.saving = false;
          this.showAddModal = false;

          this.createdCredentials = {
            username: created.employeeCode.toLowerCase(),
            email: created.email,
            initialPassword: val.password
          };
          this.showCredentialsModal = true;

          this.toastService.showSuccess(
            'Employee Created',
            `Employee record for ${created.fullName} (${created.employeeCode}) has been created successfully.`
          );
          this.loadEmployees();
          this.loadMeta();
        },
        error: (err) => {
          this.saving = false;
          this.toastService.showError('Creation Failed', err.error?.message || 'Failed to create employee account.');
        }
      });
    }
  }

  // 2. EDIT EMPLOYEE
  openEditModal(emp: AdminEmployeeDetailDto): void {
    this.selectedEmployee = emp;
    this.editSubmitted = false;
    this.editForm.patchValue({
      firstName: emp.firstName,
      lastName: emp.lastName,
      phone: emp.phone || '',
      dateOfBirth: emp.dateOfBirth || '',
      joiningDate: emp.joiningDate || '',
      departmentId: emp.departmentId || '',
      designation: emp.designation || '',
      managerId: emp.managerId || '',
      role: emp.role,
      status: emp.status
    });
    this.showEditModal = true;
  }

  submitEdit(): void {
    this.editSubmitted = true;
    if (this.editForm.valid && this.selectedEmployee && !this.saving) {
      this.saving = true;
      const empId = this.selectedEmployee.id;

      this.adminService.updateEmployee(empId, this.editForm.value).subscribe({
        next: (updated) => {
          this.saving = false;
          this.showEditModal = false;
          this.selectedEmployee = null;

          this.toastService.showSuccess('Employee Updated', `Employee profile for ${updated.fullName} has been updated.`);
          this.loadEmployees();
          this.loadMeta();
        },
        error: (err) => {
          this.saving = false;
          this.toastService.showError('Update Failed', err.error?.message || 'Failed to update employee details.');
        }
      });
    }
  }

  // 3. VIEW DETAILS
  openDetailsModal(emp: AdminEmployeeDetailDto): void {
    this.selectedEmployee = emp;
    this.showDetailsModal = true;
  }

  // 4. MANAGE BALANCES
  openBalanceModal(emp: AdminEmployeeDetailDto): void {
    this.selectedEmployee = emp;
    this.showBalanceModal = true;
  }

  updateBalance(balanceId: number, currentAllocated: number): void {
    const inputVal = prompt(`Enter new annual allocated days for this leave type:`, currentAllocated.toString());
    if (inputVal !== null && this.selectedEmployee) {
      const newAllocated = parseFloat(inputVal);
      if (isNaN(newAllocated) || newAllocated < 0) {
        this.toastService.showError('Invalid Input', 'Please enter a valid positive number.');
        return;
      }

      this.adminService.updateEmployeeLeaveBalance(this.selectedEmployee.id, balanceId, newAllocated).subscribe({
        next: (updated) => {
          this.selectedEmployee = updated;
          this.toastService.showSuccess('Leave Balance Adjusted', 'Allocated days updated successfully.');
          this.loadEmployees();
        },
        error: (err) => {
          this.toastService.showError('Update Failed', err.error?.message || 'Failed to update leave balance.');
        }
      });
    }
  }

  // 5. TOGGLE STATUS (ACTIVATE / DEACTIVATE)
  openStatusModal(emp: AdminEmployeeDetailDto): void {
    this.selectedEmployee = emp;
    this.showStatusConfirmModal = true;
  }

  confirmStatusToggle(): void {
    if (!this.selectedEmployee || this.saving) return;

    this.saving = true;
    const empId = this.selectedEmployee.id;

    this.adminService.toggleEmployeeStatus(empId).subscribe({
      next: (updated) => {
        this.saving = false;
        this.showStatusConfirmModal = false;
        this.selectedEmployee = null;

        const actionStr = updated.status === 'ACTIVE' ? 'Activated' : 'Deactivated';
        this.toastService.showSuccess(`Employee ${actionStr}`, `Employee account for ${updated.fullName} is now ${updated.status}.`);
        this.loadEmployees();
      },
      error: (err) => {
        this.saving = false;
        this.showStatusConfirmModal = false;
        this.toastService.showError('Action Failed', err.error?.message || 'Failed to update employee status.');
      }
    });
  }

  closeModal(modalName: string): void {
    if (modalName === 'add') this.showAddModal = false;
    if (modalName === 'edit') this.showEditModal = false;
    if (modalName === 'details') this.showDetailsModal = false;
    if (modalName === 'balance') this.showBalanceModal = false;
    if (modalName === 'credentials') this.showCredentialsModal = false;
    if (modalName === 'status') this.showStatusConfirmModal = false;
  }

  getRoleBadgeType(role: Role): 'purple' | 'amber' | 'emerald' {
    switch (role) {
      case Role.ADMIN: return 'purple';
      case Role.MANAGER: return 'amber';
      default: return 'emerald';
    }
  }
}
