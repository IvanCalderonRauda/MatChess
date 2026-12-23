import { Routes } from '@angular/router';
import { AuthLayout } from './layout/auth-layout/auth-layout';
import { MainLayout } from './layout/main-layout/main-layout';

export const routes: Routes = [
  {
    path: '',
    component: MainLayout,
    children: [
      {
        path: '',
        loadComponent: () =>
          import('./pages/home/home').then((module) => module.Home),
        title: 'MatChess | Inicio',
      },
      {
        path: 'torneos',
        loadComponent: () =>
          import('./pages/tournaments/tournaments').then(
            (module) => module.Tournaments,
          ),
        title: 'MatChess | Torneos',
      },
      {
        path: 'torneos/:id',
        loadComponent: () =>
          import('./pages/tournament-detail/tournament-detail').then(
            (module) => module.TournamentDetail,
          ),
        title: 'MatChess | Detalle del torneo',
      },
      {
        path: 'clasificacion',
        loadChildren: () =>
          import('./features/standings/standings.routes').then(
            (module) => module.standingsRoutes,
          ),
        title: 'MatChess | Clasificación',
      },
      {
        path: 'perfil',
        loadComponent: () =>
          import('./pages/profile/profile').then((module) => module.Profile),
        title: 'MatChess | Perfil',
      },
    ],
  },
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
        path: 'registro',
        loadComponent: () =>
          import('./pages/register/register').then((module) => module.Register),
        title: 'MatChess | Registro',
      },
    ],
  },
  {
    path: '**',
    component: MainLayout,
    children: [
      {
        path: '',
        loadComponent: () =>
          import('./pages/not-found/not-found').then(
            (module) => module.NotFound,
          ),
        title: 'MatChess | Página no encontrada',
      },
    ],
  },
];
