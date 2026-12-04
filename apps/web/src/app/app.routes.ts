import { Routes } from '@angular/router';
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
    ],
  },
  { path: '**', redirectTo: '' },
];
