import { Route } from '@angular/router';
import { NxWelcome } from './nx-welcome';
import { Home } from './pages/home/home';

export const appRoutes: Route[] = [
  { path: '', component: NxWelcome },
  { path: 'Home', component: Home },
];
