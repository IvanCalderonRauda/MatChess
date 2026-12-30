import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { UserRole } from '../models/auth.model';
import { AuthService } from '../services/auth.service';
import { isSafeReturnUrl } from '../utils/return-url.util';

/**
 * Permite el acceso solo con sesión iniciada. Si no hay sesión,
 * redirige a /login guardando la ruta original en returnUrl.
 */
export const authGuard: CanActivateFn = (_route, state) => {
  const auth = inject(AuthService);

  if (auth.isAuthenticated()) {
    return true;
  }

  const returnUrl = isSafeReturnUrl(state.url) ? state.url : '/admin';
  return inject(Router).createUrlTree(['/login'], {
    queryParams: { returnUrl },
  });
};

/**
 * Fábrica de guard por roles. Permite el acceso solo a los roles indicados;
 * si el usuario no tiene permiso, lo redirige a /admin.
 */
export const roleGuard = (roles: readonly UserRole[]): CanActivateFn => {
  return () => {
    const auth = inject(AuthService);
    const user = auth.currentUser();

    if (user && roles.includes(user.role)) {
      return true;
    }

    return inject(Router).createUrlTree(['/admin']);
  };
};
