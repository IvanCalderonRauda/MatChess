import { Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { catchError, map, of, switchMap } from 'rxjs';
import { StandingsTable } from '../../components/standings-table/standings-table';
import type { StandingRow, Standings } from '../../models/standings.model';
import { StandingsService } from '../../services/standings.service';

type StandingsState =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'ready'; standings: Standings };

@Component({
  imports: [RouterLink, StandingsTable],
  selector: 'app-standings-view',
  standalone: true,
  template: `
    <section class="page">
      <a class="back-link" routerLink="/torneos">← Volver a torneos</a>

      @switch (state().status) {
        @case ('loading') {
          <p class="status-note" role="status">Cargando clasificación…</p>
        }
        @case ('error') {
          <div class="notice">
            <h1>Clasificación no disponible</h1>
            <p>No se pudo cargar la clasificación. Inténtalo de nuevo más tarde.</p>
          </div>
        }
        @case ('ready') {
          @if (standings(); as item) {
            <header class="page-heading">
              <p class="eyebrow">MatChess</p>
              <h1>{{ item.tournamentName }}</h1>
              <p>
                Clasificación tras la ronda {{ item.roundsPlayed }} de
                {{ item.totalRounds }}
                @if (item.roundsPlayed === item.totalRounds) {
                  <span class="badge-final">Final</span>
                }
              </p>
            </header>

            <label class="search">
              <span class="sr-only">Buscar jugador</span>
              <input
                type="search"
                placeholder="Buscar jugador…"
                (input)="onSearch($event)"
              />
            </label>

            @if (filteredRows().length > 0) {
              <div class="panel">
                <app-standings-table
                  [rows]="filteredRows()"
                  [tiebreaks]="item.tiebreaks"
                />
              </div>
            } @else {
              <p class="empty">
                No hay jugadores que coincidan con «{{ searchTerm() }}».
              </p>
            }
          }
        }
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
      justify-self: start;
      text-decoration: none;
    }

    .page-heading {
      margin: 0.75rem 0;
    }

    .eyebrow {
      color: #059669;
      font-size: 0.75rem;
      font-weight: 700;
      letter-spacing: 0.12em;
      text-transform: uppercase;
    }

    h1,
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

    .badge-final {
      background: #ecfdf5;
      border-radius: 999px;
      color: #047857;
      display: inline-block;
      font-size: 0.75rem;
      font-weight: 700;
      margin-left: 0.5rem;
      padding: 0.3rem 0.65rem;
    }

    .search input {
      border: 1px solid #cbd5e1;
      border-radius: 0.5rem;
      font: inherit;
      max-width: 20rem;
      padding: 0.625rem 0.75rem;
      width: 100%;
    }

    .panel {
      background: #fff;
      border: 1px solid #e2e8f0;
      border-radius: 1rem;
      overflow: hidden;
      padding: 1.25rem;
    }

    .status-note,
    .notice {
      color: #475569;
    }

    .empty {
      color: #64748b;
    }

    :host-context(.dark) h1 {
      color: #f8fafc;
    }

    :host-context(.dark) .panel {
      background: #0f131c;
      border-color: #1e293b;
    }

    :host-context(.dark) .search input {
      background: #0f131c;
      border-color: #475569;
      color: #f8fafc;
    }

    :host-context(.dark) .page-heading > p:last-child,
    :host-context(.dark) .empty {
      color: #94a3b8;
    }
  `,
})
export class StandingsView {
  private readonly route = inject(ActivatedRoute);
  private readonly standingsService = inject(StandingsService);

  readonly state = toSignal(
    this.route.paramMap.pipe(
      map((params) => params.get('tournamentId') ?? ''),
      switchMap((tournamentId) =>
        this.standingsService.getStandings(tournamentId).pipe(
          map(
            (standings): StandingsState => ({
              status: 'ready',
              standings,
            }),
          ),
          catchError(() => of<StandingsState>({ status: 'error' })),
        ),
      ),
    ),
    { initialValue: { status: 'loading' } as StandingsState },
  );

  readonly standings = computed<Standings | undefined>(() => {
    const current = this.state();
    return current.status === 'ready' ? current.standings : undefined;
  });

  readonly searchTerm = signal('');

  readonly filteredRows = computed<readonly StandingRow[]>(() => {
    const current = this.state();
    if (current.status !== 'ready') {
      return [];
    }

    const term = normalizeText(this.searchTerm());
    if (!term) {
      return current.standings.rows;
    }

    return current.standings.rows.filter((row) =>
      normalizeText(row.playerName).includes(term),
    );
  });

  protected onSearch(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.searchTerm.set(input.value);
  }
}

// Elimina tildes y diacríticos y pasa a minúsculas para comparar sin distinguir acentos.
function normalizeText(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}
