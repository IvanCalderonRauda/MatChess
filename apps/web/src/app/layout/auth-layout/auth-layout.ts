import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';

@Component({
  imports: [RouterOutlet],
  selector: 'app-auth-layout',
  standalone: true,
  template: `
    <main>
      <router-outlet />
    </main>
  `,
  styles: `
    :host {
      align-items: center;
      background: #f8f7f4;
      display: flex;
      justify-content: center;
      min-height: 100vh;
      padding: 2rem 1rem;
    }

    main {
      width: min(100%, 28rem);
    }

    :host-context(.dark) {
      background: #090c12;
    }
  `,
})
export class AuthLayout {}
