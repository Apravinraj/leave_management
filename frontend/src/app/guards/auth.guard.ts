import { Injectable } from '@angular/core';
import { CanActivate, ActivatedRouteSnapshot, RouterStateSnapshot, Router, UrlTree } from '@angular/router';
import { AuthService } from '../services/auth.service';

@Injectable({
  providedIn: 'root'
})
export class AuthGuard implements CanActivate {

  constructor(private authService: AuthService, private router: Router) {}

  canActivate(route: ActivatedRouteSnapshot, state: RouterStateSnapshot): boolean | UrlTree {
    if (this.authService.isLoggedIn()) {
      return true;
    }

    const targetUrl = state.url;
    if (targetUrl.startsWith('/admin') || targetUrl.startsWith('/manager')) {
      return this.router.createUrlTree(['/admin-login']);
    }

    return this.router.createUrlTree(['/login']);
  }
}
