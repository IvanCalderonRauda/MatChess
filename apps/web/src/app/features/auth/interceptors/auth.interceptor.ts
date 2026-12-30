import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { AuthService } from '../services/auth.service';

/**
 * Añade el header Authorization: Bearer <token> a las peticiones HTTP
 * cuando hay sesión. Hoy no hay llamadas HTTP, pero queda listo para
 * cuando el backend exista.
 *
 * Por seguridad, el token solo se envía a la propia API de la app,
 * nunca a dominios de terceros.
 */
export const authInterceptor: HttpInterceptorFn = (request, next) => {
  const auth = inject(AuthService);
  const token = auth.getToken();

  if (!token || !isSameOrigin(request.url)) {
    return next(request);
  }

  return next(
    request.clone({
      setHeaders: { Authorization: `Bearer ${token}` },
    }),
  );
};

function isSameOrigin(url: string): boolean {
  try {
    // Las URLs relativas se resuelven contra el origen actual.
    return new URL(url, window.location.origin).origin === window.location.origin;
  } catch {
    return false;
  }
}
