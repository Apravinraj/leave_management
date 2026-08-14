import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet } from '@angular/router';
import { TopnavComponent } from './shared/components/topnav/topnav.component';
import { SidebarComponent } from './shared/components/sidebar/sidebar.component';
import { ToastComponent } from './shared/components/toast/toast.component';
import { HealthService } from './services/health.service';
import { AuthService } from './services/auth.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    CommonModule,
    RouterOutlet,
    TopnavComponent,
    SidebarComponent,
    ToastComponent
  ],
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss']
})
export class AppComponent implements OnInit {
  title = 'Employee Leave Management System';
  backendStatus = 'CHECKING';
  sidebarCollapsed = false;

  constructor(
    private healthService: HealthService,
    public authService: AuthService
  ) {}

  ngOnInit(): void {
    this.healthService.checkHealth().subscribe({
      next: (res) => {
        if (res && res.status === 'UP') {
          this.backendStatus = 'UP';
        } else {
          this.backendStatus = 'DOWN';
        }
      },
      error: () => {
        this.backendStatus = 'DOWN';
      }
    });
  }

  toggleSidebar(): void {
    this.sidebarCollapsed = !this.sidebarCollapsed;
  }
}
