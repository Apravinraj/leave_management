import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, CanActivate, Router, UrlTree } from '@angular/router';
import { Role } from '../models/role.enum';
import { AuthService } from '../services/auth.service';

@Injectable({
  providedIn: 'root'
})
export class RoleGuard implements CanActivate {

  constructor(private authService: AuthService, private router: Router) {}

  canActivate(route: ActivatedRouteSnapshot): boolean | UrlTree {
    const expectedRoles: Role[] = route.data['roles'];
    const userRole = this.authService.getUserRole();

    if (userRole && expectedRoles && expectedRoles.includes(userRole)) {
      return true;
    }

    if (userRole === Role.ADMIN) {
      return this.router.createUrlTree(['/admin']);
    } else if (userRole === Role.MANAGER) {
      return this.router.createUrlTree(['/manager']);
    } else if (userRole === Role.EMPLOYEE) {
      return this.router.createUrlTree(['/dashboard']);
    }

    return this.router.createUrlTree(['/login']);
  }
}
