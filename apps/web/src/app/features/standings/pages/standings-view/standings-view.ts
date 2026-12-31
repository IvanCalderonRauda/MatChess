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
  templateUrl: './standings-view.html',
  styleUrl: './standings-view.css',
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
