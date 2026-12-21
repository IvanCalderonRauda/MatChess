import { Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import {
  GameResult,
  RoundStatus,
  TournamentStatus,
  TournamentSystem,
} from '@matchess-app/contracts';
import { switchMap } from 'rxjs';
import { TournamentsService } from '../../services/tournaments.service';

@Component({
  imports: [RouterLink],
  selector: 'app-tournament-detail',
  standalone: true,
  template: `
    <section class="page">
      <a class="back-link" routerLink="/torneos">← Volver a torneos</a>

      @if (tournament(); as item) {
        <header class="page-heading">
          <p class="eyebrow">{{ systemLabels[item.system] }}</p>
          <h1>{{ item.name }}</h1>
          <p>
            {{ formatDate(item.date) }} · {{ item.venue }} ·
            {{ statusLabels[item.status] }}
          </p>
          <a
            class="players-link"
            [routerLink]="['/torneos', item.id, 'players']"
          >
            Jugadores
          </a>
        </header>

        <section class="panel" aria-labelledby="players-heading">
          <h2 id="players-heading">Jugadores</h2>
          <ul class="player-list">
            @for (player of item.players; track player.id) {
              <li>
                <span>
                  @if (player.title) {
                    <strong>{{ player.title }} </strong>
                  }
                  {{ player.name }}
                </span>
                <span>{{ player.rating }} ELO</span>
              </li>
            }
          </ul>
        </section>

        <section class="panel" aria-labelledby="rounds-heading">
          <h2 id="rounds-heading">Rondas y pareos</h2>
          @for (round of item.rounds; track round.number) {
            <div class="round">
              <h3>Ronda {{ round.number }} · {{ roundStatusLabels[round.status] }}</h3>
              <ul class="pairing-list">
                @for (pairing of round.pairings; track pairing.board) {
                  <li>
                    <span>Mesa {{ pairing.board }}</span>
                    <span>{{ pairing.whitePlayer.name }}</span>
                    <strong>{{ resultLabels[pairing.result] }}</strong>
                    <span>{{ pairing.blackPlayer?.name ?? 'Bye' }}</span>
                  </li>
                }
              </ul>
            </div>
          }
        </section>

        <section class="panel" aria-labelledby="standings-heading">
          <h2 id="standings-heading">Clasificación</h2>
          <ol class="standing-list">
            @for (standing of item.standings; track standing.player.id) {
              <li>
                <span>{{ standing.player.name }}</span>
                <span>{{ standing.points }} pts · desempate {{ standing.tiebreak }}</span>
              </li>
            }
          </ol>
        </section>
      } @else {
        <h1>Detalle del torneo</h1>
        <p>No se encontró el torneo solicitado.</p>
      }
    </section>
  `,
  styles: `
    :host {
      display: block;
    }

    .page {
      display: grid;
      gap: 1.25rem;
      margin: 0 auto;
      max-width: 64rem;
      padding: 3rem 1.5rem;
    }

    .back-link {
      color: #047857;
      font-weight: 600;
      text-decoration: none;
    }

    .page-heading {
      margin: 0.75rem 0;
    }

    .players-link {
      background: #059669;
      border-radius: 0.5rem;
      color: #fff;
      display: inline-block;
      font-weight: 600;
      margin-top: 0.75rem;
      padding: 0.55rem 0.9rem;
      text-decoration: none;
    }

    .players-link:hover {
      background: #047857;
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
    h3,
    p {
      margin-top: 0;
    }

    h1,
    h2 {
      color: #0f172a;
    }

    .page-heading > p:last-child {
      color: #64748b;
      margin-bottom: 0;
    }

    .panel {
      background: #fff;
      border: 1px solid #e2e8f0;
      border-radius: 1rem;
      padding: 1.5rem;
    }

    h2 {
      font-size: 1.2rem;
      margin-bottom: 1rem;
    }

    .player-list,
    .pairing-list,
    .standing-list {
      list-style: none;
      margin: 0;
      padding: 0;
    }

    .player-list li,
    .standing-list li {
      align-items: center;
      border-top: 1px solid #e2e8f0;
      color: #334155;
      display: flex;
      justify-content: space-between;
      padding: 0.75rem 0;
    }

    .round + .round {
      border-top: 1px solid #e2e8f0;
      margin-top: 1rem;
      padding-top: 1rem;
    }

    h3 {
      color: #334155;
      font-size: 1rem;
    }

    .pairing-list li {
      align-items: center;
      color: #475569;
      display: grid;
      gap: 0.5rem;
      grid-template-columns: 5rem 1fr 5rem 1fr;
      padding: 0.5rem 0;
    }

    :host-context(.dark) h1,
    :host-context(.dark) h2,
    :host-context(.dark) h3 {
      color: #f8fafc;
    }

    :host-context(.dark) .panel {
      background: #0f131c;
      border-color: #1e293b;
    }

    :host-context(.dark) .player-list li,
    :host-context(.dark) .standing-list li,
    :host-context(.dark) .pairing-list li {
      border-color: #1e293b;
      color: #cbd5e1;
    }

    @media (max-width: 40rem) {
      .pairing-list li {
        grid-template-columns: 3.5rem 1fr 3rem 1fr;
        font-size: 0.8rem;
      }
    }
  `,
})
export class TournamentDetail {
  private readonly route = inject(ActivatedRoute);
  private readonly tournamentsService = inject(TournamentsService);
  readonly tournament = toSignal(
    this.route.paramMap.pipe(
      switchMap((params) =>
        this.tournamentsService.getTournamentById(params.get('id') ?? ''),
      ),
    ),
    { initialValue: undefined },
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
  protected readonly roundStatusLabels: Record<RoundStatus, string> = {
    [RoundStatus.DRAFT]: 'Borrador',
    [RoundStatus.PUBLISHED]: 'Publicada',
    [RoundStatus.FINISHED]: 'Finalizada',
  };
  protected readonly resultLabels: Record<GameResult, string> = {
    [GameResult.PENDING]: 'Pendiente',
    [GameResult.WHITE_WIN]: '1 - 0',
    [GameResult.DRAW]: '½ - ½',
    [GameResult.BLACK_WIN]: '0 - 1',
    [GameResult.BYE]: 'Bye',
    [GameResult.WHITE_WIN_FORFEIT]: '1 - 0 (incomparecencia)',
    [GameResult.BLACK_WIN_FORFEIT]: '0 - 1 (incomparecencia)',
  };
  private readonly dateFormatter = new Intl.DateTimeFormat('es', {
    dateStyle: 'long',
    timeZone: 'UTC',
  });

  protected formatDate(date: string): string {
    return this.dateFormatter.format(new Date(`${date}T00:00:00Z`));
  }
}
