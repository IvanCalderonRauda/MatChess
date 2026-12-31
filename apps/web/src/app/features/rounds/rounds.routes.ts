import { Routes } from '@angular/router';

export const ROUNDS_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./pages/round-list/round-list').then(
        (module) => module.RoundList,
      ),
    title: 'MatChess | Rondas',
  },
  {
    path: ':roundNumber',
    loadComponent: () =>
      import('./pages/round-detail/round-detail').then(
        (module) => module.RoundDetail,
      ),
    title: 'MatChess | Ronda',
  },
];
