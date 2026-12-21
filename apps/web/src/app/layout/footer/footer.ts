import { Component } from '@angular/core';

@Component({
  selector: 'app-footer',
  standalone: true,
  template: `
    <footer>
      <p>© {{ currentYear }} MatChess Platform. Todos los derechos reservados.</p>
    </footer>
  `,
  styles: `
    :host {
      display: block;
    }

    footer {
      background: #fdfcfb;
      border-top: 1px solid #e2e8f0;
      color: #64748b;
      padding: 1.5rem;
      text-align: center;
    }

    p {
      font-size: 0.875rem;
      margin: 0;
    }

    :host-context(.dark) footer {
      background: #090c12;
      border-color: #1e293b;
      color: #94a3b8;
    }
  `,
})
export class Footer {
  protected readonly currentYear = new Date().getFullYear();
}
