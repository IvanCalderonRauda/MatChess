import { Routes } from '@angular/router';

export const standingsRoutes: Routes = [
  {
    path: ':tournamentId',
    loadComponent: () =>
      import('./pages/standings-view/standings-view').then(
        (module) => module.StandingsView,
      ),
    title: 'MatChess | Clasificación',
  },
];
