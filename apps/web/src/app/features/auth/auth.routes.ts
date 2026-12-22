import { Route } from '@angular/router';
import { AuthLayout } from '../../layout/auth-layout/auth-layout';
import { MainLayout } from '../../layout/main-layout/main-layout';
import { authGuard } from './guards/auth.guard';

export const authRoutes: Route[] = [
  {
    path: '',
    component: AuthLayout,
    children: [
      {
        path: 'login',
        loadComponent: () =>
          import('./pages/login/login').then((module) => module.Login),
        title: 'MatChess | Iniciar sesión',
      },
      {
        path: 'register',
        loadComponent: () =>
          import('./pages/register/register').then((module) => module.Register),
        title: 'MatChess | Registro',
      },
    ],
  },
  {
    path: 'admin',
    component: MainLayout,
    canActivate: [authGuard],
    children: [
      {
        path: '',
        loadComponent: () =>
          import('./pages/admin-home/admin-home').then(
            (module) => module.AdminHome,
          ),
        title: 'MatChess | Administración',
      },
    ],
  },
];
