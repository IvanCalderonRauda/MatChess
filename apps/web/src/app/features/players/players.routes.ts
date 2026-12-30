import { Routes } from '@angular/router';

export const PLAYER_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./pages/player-list/player-list').then(
        (module) => module.PlayerList,
      ),
    title: 'MatChess | Jugadores',
  },
  {
    // 'new' debe ir antes de cualquier ruta con :playerId.
    path: 'new',
    loadComponent: () =>
      import('./pages/player-form/player-form').then(
        (module) => module.PlayerForm,
      ),
    title: 'MatChess | Inscribir jugador',
  },
  {
    path: ':playerId/edit',
    loadComponent: () =>
      import('./pages/player-form/player-form').then(
        (module) => module.PlayerForm,
      ),
    title: 'MatChess | Editar jugador',
  },
];
