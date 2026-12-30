import { DOCUMENT } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../features/auth/services/auth.service';
import { isSafePictureUrl } from '../../features/auth/utils/return-url.util';

@Component({
  imports: [RouterLink, RouterLinkActive],
  selector: 'app-header',
  standalone: true,
  templateUrl: './header.html',
  styleUrl: './header.css',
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
