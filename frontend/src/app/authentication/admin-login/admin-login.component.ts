import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { Role } from '../../models/role.enum';

@Component({
  selector: 'app-admin-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  templateUrl: './admin-login.component.html',
  styleUrls: ['./admin-login.component.scss']
})
export class AdminLoginComponent implements OnInit {
  adminForm: FormGroup;
  submitted = false;
  loading = false;
  loginError = '';

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private authService: AuthService
  ) {
    this.adminForm = this.fb.group({
      usernameOrEmail: ['admin', [Validators.required]],
      password: ['admin123', [Validators.required, Validators.minLength(6)]],
      role: [Role.ADMIN, [Validators.required]]
    });
  }

  ngOnInit(): void {
    if (this.authService.isLoggedIn()) {
      const role = this.authService.getUserRole();
      if (role === Role.ADMIN) {
        this.router.navigate(['/admin']);
      } else if (role === Role.MANAGER) {
        this.router.navigate(['/manager']);
      }
    }
  }

  onSubmit(): void {
    this.submitted = true;
    this.loginError = '';

    if (this.adminForm.valid) {
      this.loading = true;
      const { usernameOrEmail, password } = this.adminForm.value;

      this.authService.login({ usernameOrEmail, password }).subscribe({
        next: (res) => {
          this.loading = false;
          if (res.role === Role.ADMIN) {
            this.router.navigate(['/admin']);
          } else if (res.role === Role.MANAGER) {
            this.router.navigate(['/manager']);
          } else {
            this.router.navigate(['/dashboard']);
          }
        },
        error: (err) => {
          this.loading = false;
          if (err.status === 401) {
            this.loginError = 'Invalid administrator credentials. Access denied.';
          } else {
            this.loginError = err.error?.message || 'Authentication failed. Please verify server status.';
          }
        }
      });
    }
  }
}
