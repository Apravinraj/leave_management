import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { EmployeeProfileResponseDto, EmployeeService } from '../../services/employee.service';
import { ToastService } from '../../services/toast.service';
import { PageHeaderComponent, Breadcrumb } from '../../shared/components/page-header/page-header.component';
import { BadgeComponent } from '../../shared/components/badge/badge.component';
import { LoadingStateComponent } from '../../shared/components/loading-state/loading-state.component';

@Component({
  selector: 'app-employee-profile',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    PageHeaderComponent,
    BadgeComponent,
    LoadingStateComponent
  ],
  templateUrl: './employee-profile.component.html',
  styleUrls: ['./employee-profile.component.scss']
})
export class EmployeeProfileComponent implements OnInit {
  profileForm: FormGroup;
  profileData: EmployeeProfileResponseDto | null = null;
  loading = true;
  saving = false;
  submitted = false;

  breadcrumbs: Breadcrumb[] = [
    { label: 'Dashboard', route: '/dashboard' },
    { label: 'Employee Portal', route: '/employee' },
    { label: 'My Profile' }
  ];

  constructor(
    private fb: FormBuilder,
    private employeeService: EmployeeService,
    private toastService: ToastService
  ) {
    this.profileForm = this.fb.group({
      firstName: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(50)]],
      lastName: ['', [Validators.required, Validators.maxLength(50)]],
      phone: ['', [Validators.pattern('^[0-9+\\-\\s()]{7,20}$')]],
      dateOfBirth: ['']
    });
  }

  ngOnInit(): void {
    this.loadProfile();
  }

  loadProfile(): void {
    this.loading = true;
    this.employeeService.getMyProfile().subscribe({
      next: (profile) => {
        this.profileData = profile;
        this.profileForm.patchValue({
          firstName: profile.firstName,
          lastName: profile.lastName,
          phone: profile.phone || '',
          dateOfBirth: profile.dateOfBirth || ''
        });
        this.loading = false;
      },
      error: (err) => {
        this.loading = false;
        this.toastService.showError('Error Loading Profile', err.error?.message || 'Unable to fetch profile details.');
      }
    });
  }

  onSubmit(): void {
    this.submitted = true;

    if (this.profileForm.valid && !this.saving) {
      this.saving = true;
      this.employeeService.updateMyProfile(this.profileForm.value).subscribe({
        next: (updatedProfile) => {
          this.saving = false;
          this.profileData = updatedProfile;
          this.toastService.showSuccess('Profile Saved', 'Your personal details have been updated successfully.');
        },
        error: (err) => {
          this.saving = false;
          this.toastService.showError('Update Failed', err.error?.message || 'Failed to update personal details.');
        }
      });
    }
  }

  resetForm(): void {
    if (this.profileData) {
      this.profileForm.patchValue({
        firstName: this.profileData.firstName,
        lastName: this.profileData.lastName,
        phone: this.profileData.phone || '',
        dateOfBirth: this.profileData.dateOfBirth || ''
      });
    }
  }
}
