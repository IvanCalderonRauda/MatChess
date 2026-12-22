import { DOCUMENT } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../features/auth/services/auth.service';
import { isSafePictureUrl } from '../../features/auth/utils/return-url.util';

@Component({
  imports: [RouterLink, RouterLinkActive],
  selector: 'app-header',
  standalone: true,
  template: `
    <header class="site-header">
      <div class="header-content">
        <a class="brand" routerLink="/" aria-label="MatChess, inicio">
          <svg
            aria-hidden="true"
            class="brand-icon"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <path d="M12 2v3" />
            <path d="M10.5 3.5h3" />
            <path d="M5 18h14" />
            <path d="M6 21h12" />
            <path d="M7 18l-2-9 4.5 3L12 7l2.5 5L19 9l-2 9H7z" />
          </svg>
          <span>MatChess</span>
        </a>

        <nav aria-label="Navegación principal">
          <a
            routerLink="/"
            routerLinkActive="active"
            [routerLinkActiveOptions]="{ exact: true }"
            ariaCurrentWhenActive="page"
          >
            Inicio
          </a>
          <a
            routerLink="/"
            fragment="torneos"
            routerLinkActive="active"
            [routerLinkActiveOptions]="{
              paths: 'exact',
              queryParams: 'ignored',
              matrixParams: 'ignored',
              fragment: 'exact'
            }"
          >
            Explorar torneos
          </a>
          <a routerLink="/torneos" routerLinkActive="active">Torneos</a>
          <a routerLink="/perfil" routerLinkActive="active">Perfil</a>
          @if (currentUser(); as user) {
            @if (safePicture(); as picture) {
              <img
                class="user-avatar"
                [src]="picture"
                [attr.alt]="'Foto de perfil de ' + user.name"
              />
            }
            <span class="user-name">{{ user.name }}</span>
            <a routerLink="/admin" routerLinkActive="active">Administración</a>
            <button class="logout" type="button" (click)="logout()">
              Cerrar sesión
            </button>
          } @else {
            <a routerLink="/login" routerLinkActive="active">Iniciar sesión</a>
          }
          <a
            routerLink="/"
            fragment="caracteristicas"
            routerLinkActive="active"
            [routerLinkActiveOptions]="{
              paths: 'exact',
              queryParams: 'ignored',
              matrixParams: 'ignored',
              fragment: 'exact'
            }"
          >
            Cómo funciona
          </a>
          <a
            routerLink="/"
            fragment="arbitros"
            routerLinkActive="active"
            [routerLinkActiveOptions]="{
              paths: 'exact',
              queryParams: 'ignored',
              matrixParams: 'ignored',
              fragment: 'exact'
            }"
          >
            Árbitros
          </a>
        </nav>
        <button
          class="theme-toggle"
          type="button"
          aria-label="Alternar tema claro u oscuro"
          (click)="toggleTheme()"
        >
          Cambiar tema
        </button>
      </div>
    </header>
  `,
  styles: `
    :host {
      display: block;
    }

    .site-header {
      background: #fdfcfb;
      border-bottom: 1px solid #e2e8f0;
    }

    .header-content {
      align-items: center;
      display: flex;
      flex-wrap: wrap;
      gap: 1rem 2rem;
      justify-content: space-between;
      margin: 0 auto;
      max-width: 80rem;
      min-height: 4rem;
      padding: 0.75rem 1.5rem;
    }

    .theme-toggle {
      background: transparent;
      border: 1px solid #cbd5e1;
      border-radius: 0.5rem;
      color: #475569;
      cursor: pointer;
      font: inherit;
      font-size: 0.75rem;
      padding: 0.4rem 0.65rem;
    }

    .brand {
      align-items: center;
      color: #0f172a;
      display: inline-flex;
      font-size: 1.25rem;
      font-weight: 800;
      gap: 0.625rem;
      text-decoration: none;
    }

    .brand-icon {
      color: #059669;
      height: 1.75rem;
      width: 1.75rem;
    }

    nav {
      align-items: center;
      display: flex;
      flex-wrap: wrap;
      gap: 0.5rem 1.5rem;
    }

    nav a {
      color: #475569;
      font-size: 0.875rem;
      font-weight: 500;
      text-decoration: none;
    }

    nav a:hover,
    nav a.active {
      color: #059669;
    }

    .user-avatar {
      border-radius: 50%;
      height: 1.75rem;
      width: 1.75rem;
    }

    .user-name {
      color: #334155;
      font-size: 0.875rem;
      font-weight: 600;
    }

    .logout {
      background: transparent;
      border: 1px solid #cbd5e1;
      border-radius: 0.5rem;
      color: #475569;
      cursor: pointer;
      font: inherit;
      font-size: 0.75rem;
      padding: 0.4rem 0.65rem;
    }

    :host-context(.dark) .site-header {
      background: #090c12;
      border-color: #1e293b;
    }

    :host-context(.dark) .brand {
      color: #fff;
    }

    :host-context(.dark) nav a {
      color: #cbd5e1;
    }

    :host-context(.dark) nav a:hover,
    :host-context(.dark) nav a.active {
      color: #34d399;
    }

    :host-context(.dark) .user-name {
      color: #cbd5e1;
    }

    :host-context(.dark) .logout {
      border-color: #475569;
      color: #cbd5e1;
    }

    :host-context(.dark) .theme-toggle {
      border-color: #475569;
      color: #cbd5e1;
    }

    @media (max-width: 40rem) {
      .header-content {
        padding: 0.75rem 1rem;
      }

      nav {
        gap: 0.5rem 1rem;
      }
    }
  `,
})
export class Header {
  private readonly document = inject(DOCUMENT);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  readonly currentUser = this.auth.currentUser;
  readonly safePicture = computed(() => {
    const picture = this.auth.currentUser()?.picture;
    return isSafePictureUrl(picture) ? picture : null;
  });

  constructor() {
    const browserWindow = this.document.defaultView;
    const savedTheme = browserWindow?.localStorage.getItem('matchess-theme');
    const prefersDark =
      browserWindow &&
      typeof browserWindow.matchMedia === 'function' &&
      browserWindow.matchMedia('(prefers-color-scheme: dark)').matches;
    if (
      savedTheme === 'dark' ||
      (!savedTheme && prefersDark)
    ) {
      this.document.documentElement.classList.add('dark');
    }
  }

  toggleTheme(): void {
    const isDark = this.document.documentElement.classList.toggle('dark');
    this.document.defaultView?.localStorage.setItem(
      'matchess-theme',
      isDark ? 'dark' : 'light',
    );
  }

  logout(): void {
    this.auth.logout();
    void this.router.navigate(['/']);
  }
}
