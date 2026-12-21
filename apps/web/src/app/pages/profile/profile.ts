import { Component } from '@angular/core';
import { userMock } from '../../mocks/user.mock';

@Component({
  selector: 'app-profile',
  standalone: true,
  template: `
    <section class="page">
      <p class="eyebrow">Cuenta</p>
      <h1>Mi perfil</h1>

      <article class="profile-card">
        <div class="avatar" aria-hidden="true">{{ initials }}</div>
        <div>
          <h2>{{ user.fullName }}</h2>
          <p>{{ user.role }}</p>
        </div>
        <dl>
          <div>
            <dt>Correo electrónico</dt>
            <dd>{{ user.email }}</dd>
          </div>
          <div>
            <dt>Club</dt>
            <dd>{{ user.club }}</dd>
          </div>
          <div>
            <dt>Federación</dt>
            <dd>{{ user.federationId }}</dd>
          </div>
          <div>
            <dt>Miembro desde</dt>
            <dd>{{ user.memberSince }}</dd>
          </div>
        </dl>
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

    h1,
    h2,
    p {
      margin-top: 0;
    }

    h1,
    h2 {
      color: #0f172a;
    }

    .profile-card {
      align-items: center;
      background: #fff;
      border: 1px solid #e2e8f0;
      border-radius: 1rem;
      display: grid;
      gap: 1rem;
      grid-template-columns: auto 1fr;
      margin-top: 1.5rem;
      padding: 1.5rem;
    }

    .avatar {
      align-items: center;
      background: #d1fae5;
      border-radius: 50%;
      color: #047857;
      display: flex;
      font-size: 1.2rem;
      font-weight: 700;
      height: 3.5rem;
      justify-content: center;
      width: 3.5rem;
    }

    h2 {
      margin-bottom: 0.25rem;
    }

    .profile-card > div:nth-child(2) p {
      color: #64748b;
      margin-bottom: 0;
    }

    dl {
      border-top: 1px solid #e2e8f0;
      display: grid;
      gap: 1rem;
      grid-column: 1 / -1;
      grid-template-columns: repeat(auto-fit, minmax(12rem, 1fr));
      margin: 0.5rem 0 0;
      padding-top: 1rem;
    }

    dt {
      color: #64748b;
      font-size: 0.8rem;
    }

    dd {
      color: #334155;
      font-weight: 600;
      margin: 0.25rem 0 0;
    }

    :host-context(.dark) h1,
    :host-context(.dark) h2,
    :host-context(.dark) dd {
      color: #f8fafc;
    }

    :host-context(.dark) .profile-card {
      background: #0f131c;
      border-color: #1e293b;
    }

    :host-context(.dark) dl {
      border-color: #1e293b;
    }
  `,
})
export class Profile {
  readonly user = userMock;
  readonly initials = userMock.fullName
    .split(' ')
    .map((part) => part[0])
    .join('');
}
