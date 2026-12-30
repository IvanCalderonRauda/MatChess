import { Component, computed, inject } from '@angular/core';
import { AuthService } from '../../services/auth.service';
import { isSafePictureUrl } from '../../utils/return-url.util';

@Component({
  selector: 'app-admin-home',
  standalone: true,
  template: `
    <section class="page">
      <p class="eyebrow">Administración</p>
      <h1>Hola, {{ userName() }}</h1>
      <p class="muted">Rol: {{ roleLabel() }}</p>

      @if (safePicture(); as picture) {
        <img
          class="avatar"
          [src]="picture"
          [attr.alt]="'Foto de perfil de ' + userName()"
          width="48"
          height="48"
        />
      }

      <article class="card">
        <p>Aquí irá el panel de administración.</p>
      </article>
    </section>
  `,
  styles: `
    :host {
      display: block;
    }

    .page {
      margin: 0 auto;
      max-width: 56rem;
      padding: 3rem 1.5rem;
    }

    .eyebrow {
      color: #059669;
      font-size: 0.75rem;
      font-weight: 700;
      letter-spacing: 0.12em;
      text-transform: uppercase;
    }

    h1 {
      color: #0f172a;
      margin: 0.25rem 0;
    }

    .muted {
      color: #64748b;
    }

    .avatar {
      border-radius: 50%;
      display: block;
      margin: 1rem 0;
    }

    .card {
      background: #fff;
      border: 1px solid #e2e8f0;
      border-radius: 1rem;
      margin-top: 1.5rem;
      padding: 1.5rem;
    }

    :host-context(.dark) h1 {
      color: #f8fafc;
    }

    :host-context(.dark) .card {
      background: #0f131c;
      border-color: #1e293b;
    }
  `,
})
export class AdminHome {
  private readonly auth = inject(AuthService);

  readonly userName = computed(() => this.auth.currentUser()?.name ?? '');
  readonly roleLabel = computed(() =>
    this.auth.currentUser()?.role === 'ADMIN' ? 'Administrador' : 'Organizador',
  );
  readonly safePicture = computed(() => {
    const picture = this.auth.currentUser()?.picture;
    return isSafePictureUrl(picture) ? picture : null;
  });
}
