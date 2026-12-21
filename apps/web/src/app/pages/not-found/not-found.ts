import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  imports: [RouterLink],
  selector: 'app-not-found',
  standalone: true,
  template: `
    <section class="not-found">
      <p class="code">404</p>
      <h1>No encontrada</h1>
      <p>La página que buscas no existe o fue movida.</p>
      <a routerLink="/">Volver al inicio</a>
    </section>
  `,
  styles: `
    :host {
      display: block;
    }

    .not-found {
      margin: 0 auto;
      max-width: 42rem;
      padding: 6rem 1.5rem;
      text-align: center;
    }

    .code {
      color: #059669;
      font-size: 4rem;
      font-weight: 800;
      letter-spacing: -0.05em;
      margin: 0;
    }

    h1 {
      color: #0f172a;
      margin: 0.5rem 0;
    }

    .not-found > p:not(.code) {
      color: #64748b;
    }

    a {
      color: #047857;
      display: inline-block;
      font-weight: 600;
      margin-top: 0.75rem;
      text-decoration: none;
    }

    a:hover {
      text-decoration: underline;
    }

    :host-context(.dark) h1 {
      color: #f8fafc;
    }
  `,
})
export class NotFound {}
