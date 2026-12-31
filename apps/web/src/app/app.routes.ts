import { Routes } from '@angular/router';
import { MainLayout } from './layout/main-layout/main-layout';
import { authRoutes } from './features/auth/auth.routes';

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
        // Ruta hija del torneo: el módulo de jugadores lee el :id desde su ruta padre.
        path: 'torneos/:id/players',
        loadChildren: () =>
          import('./features/players/players.routes').then(
            (module) => module.PLAYER_ROUTES,
          ),
      },
      {
        // Ruta hija del torneo: el módulo de rondas lee el :id desde su ruta padre.
        path: 'torneos/:id/rondas',
        loadChildren: () =>
          import('./features/rounds/rounds.routes').then(
            (module) => module.ROUNDS_ROUTES,
          ),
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
  // Rutas de autenticación (login, register y admin) del módulo features/auth.
  ...authRoutes,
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
