import { Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { TournamentStatus, TournamentSystem } from '@matchess-app/contracts';
import { TournamentsService } from '../../services/tournaments.service';

@Component({
  imports: [RouterLink],
  selector: 'app-tournaments',
  standalone: true,
  template: `
    <section class="page">
      <header class="page-heading">
        <p class="eyebrow">MatChess</p>
        <h1>Torneos</h1>
        <p>Explora los torneos y consulta sus detalles.</p>
      </header>

      <div class="tournament-grid">
        @for (tournament of tournaments(); track tournament.id) {
          <article class="tournament-card">
            <div class="card-heading">
              <span class="status">{{ statusLabels[tournament.status] }}</span>
              <span class="system">{{ systemLabels[tournament.system] }}</span>
            </div>
            <h2>{{ tournament.name }}</h2>
            <dl>
              <div>
                <dt>Fecha</dt>
                <dd>{{ formatDate(tournament.date) }}</dd>
              </div>
              <div>
                <dt>Sede</dt>
                <dd>{{ tournament.venue }}</dd>
              </div>
              <div>
                <dt>Jugadores</dt>
                <dd>{{ tournament.players.length }}</dd>
              </div>
            </dl>
            <a [routerLink]="['/torneos', tournament.id]">Ver detalle</a>
          </article>
        } @empty {
          <p>No hay torneos disponibles.</p>
        }
      </div>
    </section>
  `,
  styles: `
    :host {
      display: block;
    }

    .page {
      margin: 0 auto;
      max-width: 80rem;
      padding: 3rem 1.5rem;
    }

    .page-heading {
      margin-bottom: 2rem;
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

    h1 {
      color: #0f172a;
      margin-bottom: 0.5rem;
    }

    .page-heading > p:last-child {
      color: #64748b;
      margin-bottom: 0;
    }

    .tournament-grid {
      display: grid;
      gap: 1.25rem;
      grid-template-columns: repeat(auto-fit, minmax(min(100%, 18rem), 1fr));
    }

    .tournament-card {
      background: #fff;
      border: 1px solid #e2e8f0;
      border-radius: 1rem;
      padding: 1.5rem;
    }

    .card-heading {
      align-items: center;
      display: flex;
      flex-wrap: wrap;
      gap: 0.5rem;
      justify-content: space-between;
    }

    .status,
    .system {
      background: #ecfdf5;
      border-radius: 999px;
      color: #047857;
      font-size: 0.75rem;
      padding: 0.3rem 0.65rem;
    }

    .system {
      background: #f1f5f9;
      color: #475569;
    }

    h2 {
      color: #0f172a;
      font-size: 1.2rem;
      margin: 1.25rem 0;
    }

    dl {
      display: grid;
      gap: 0.75rem;
      margin: 0 0 1.25rem;
    }

    dl div {
      display: flex;
      gap: 0.5rem;
      justify-content: space-between;
    }

    dt {
      color: #64748b;
    }

    dd {
      color: #334155;
      font-weight: 600;
      margin: 0;
      text-align: right;
    }

    a {
      color: #047857;
      font-weight: 600;
      text-decoration: none;
    }

    a:hover {
      text-decoration: underline;
    }

    :host-context(.dark) h1,
    :host-context(.dark) h2 {
      color: #f8fafc;
    }

    :host-context(.dark) .tournament-card {
      background: #0f131c;
      border-color: #1e293b;
    }

    :host-context(.dark) dd {
      color: #cbd5e1;
    }
  `,
})
export class Tournaments {
  private readonly tournamentsService = inject(TournamentsService);
  readonly tournaments = toSignal(
    this.tournamentsService.getAllTournaments(),
    { initialValue: [] },
  );
  protected readonly statusLabels: Record<TournamentStatus, string> = {
    [TournamentStatus.DRAFT]: 'Borrador',
    [TournamentStatus.IN_PROGRESS]: 'En curso',
    [TournamentStatus.FINISHED]: 'Finalizado',
  };
  protected readonly systemLabels: Record<TournamentSystem, string> = {
    [TournamentSystem.SWISS]: 'Sistema suizo',
    [TournamentSystem.ROUND_ROBIN]: 'Round robin',
  };
  private readonly dateFormatter = new Intl.DateTimeFormat('es', {
    dateStyle: 'long',
    timeZone: 'UTC',
  });

  protected formatDate(date: string): string {
    return this.dateFormatter.format(new Date(`${date}T00:00:00Z`));
  }
}
