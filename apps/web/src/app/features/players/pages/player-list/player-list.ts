import { Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { EMPTY, map } from 'rxjs';
import { Player, PLAYER_STATUS_LABELS } from '../../models/player.model';
import { PlayerService } from '../../services/player.service';

type SortOption = 'name' | 'rating';

@Component({
  selector: 'app-player-list',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './player-list.html',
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

    .page-header {
      align-items: flex-end;
      display: flex;
      flex-wrap: wrap;
      gap: 1rem;
      justify-content: space-between;
    }

    .eyebrow {
      color: #059669;
      font-size: 0.75rem;
      font-weight: 700;
      letter-spacing: 0.12em;
      margin: 0 0 0.25rem;
      text-transform: uppercase;
    }

    h1 {
      color: #0f172a;
      margin: 0 0 0.25rem;
    }

    .muted {
      color: #64748b;
      margin: 0;
    }

    .card {
      background: #fff;
      border: 1px solid #e2e8f0;
      border-radius: 1rem;
      padding: 1.25rem;
    }

    .toolbar {
      align-items: end;
      display: flex;
      flex-wrap: wrap;
      gap: 1rem;
      justify-content: space-between;
    }

    .toolbar label {
      color: #334155;
      display: grid;
      font-size: 0.85rem;
      font-weight: 600;
      gap: 0.35rem;
    }

    .search-field {
      flex: 1 1 16rem;
    }

    input,
    select {
      border: 1px solid #cbd5e1;
      border-radius: 0.5rem;
      font: inherit;
      padding: 0.55rem 0.7rem;
    }

    .table-wrapper {
      overflow-x: auto;
      padding: 0;
    }

    table {
      border-collapse: collapse;
      width: 100%;
    }

    th,
    td {
      padding: 0.75rem 1rem;
      text-align: left;
    }

    th {
      color: #64748b;
      font-size: 0.75rem;
      letter-spacing: 0.05em;
      text-transform: uppercase;
    }

    tbody tr {
      border-top: 1px solid #e2e8f0;
    }

    td {
      color: #334155;
    }

    .actions-heading,
    .actions {
      text-align: right;
    }

    .actions {
      white-space: nowrap;
    }

    .actions > * + * {
      margin-left: 0.4rem;
    }

    .confirm-text {
      color: #b91c1c;
      font-size: 0.85rem;
    }

    .badge {
      background: #ecfdf5;
      border-radius: 999px;
      color: #047857;
      display: inline-block;
      font-size: 0.75rem;
      font-weight: 600;
      padding: 0.25rem 0.6rem;
    }

    .badge-withdrawn {
      background: #f1f5f9;
      color: #64748b;
    }

    .btn {
      background: #fff;
      border: 1px solid #cbd5e1;
      border-radius: 0.5rem;
      color: #334155;
      cursor: pointer;
      display: inline-block;
      font: inherit;
      font-size: 0.85rem;
      font-weight: 600;
      padding: 0.45rem 0.8rem;
      text-decoration: none;
    }

    .btn:hover {
      background: #f8fafc;
    }

    .btn-primary {
      background: #059669;
      border-color: #059669;
      color: #fff;
    }

    .btn-primary:hover {
      background: #047857;
    }

    .btn-danger {
      background: #b91c1c;
      border-color: #b91c1c;
      color: #fff;
    }

    .btn-danger:hover {
      background: #991b1b;
    }

    .empty {
      color: #64748b;
      margin: 0;
      text-align: center;
    }

    :host-context(.dark) h1 {
      color: #f8fafc;
    }

    :host-context(.dark) .card {
      background: #0f131c;
      border-color: #1e293b;
    }

    :host-context(.dark) td,
    :host-context(.dark) .toolbar label {
      color: #cbd5e1;
    }

    :host-context(.dark) tbody tr {
      border-color: #1e293b;
    }

    :host-context(.dark) input,
    :host-context(.dark) select {
      background: #0f131c;
      border-color: #334155;
      color: #e2e8f0;
    }

    :host-context(.dark) .btn:not(.btn-primary):not(.btn-danger) {
      background: #0f131c;
      border-color: #334155;
      color: #e2e8f0;
    }
  `,
})
export class PlayerList {
  private readonly route = inject(ActivatedRoute);
  private readonly playerService = inject(PlayerService);

  protected readonly statusLabels = PLAYER_STATUS_LABELS;
  protected readonly searchTerm = signal('');
  protected readonly sortBy = signal<SortOption>('name');
  protected readonly pendingWithdrawalId = signal<string | null>(null);

  // La ruta hija hereda el id del torneo desde el padre /torneos/:id/players.
  readonly tournamentId = toSignal(
    (this.route.parent?.paramMap ?? EMPTY).pipe(
      map((params) => params.get('id') ?? ''),
    ),
    { initialValue: '' },
  );

  protected readonly players = computed(() =>
    this.playerService.getByTournament(this.tournamentId()),
  );

  protected readonly filteredPlayers = computed(() => {
    const term = this.searchTerm().trim().toLowerCase();
    const result: Player[] = [];

    // Filtrado por nombre y orden en un solo paso, con bucles explícitos para leerlo fácil.
    for (const player of this.players()) {
      if (player.name.toLowerCase().includes(term)) {
        result.push(player);
      }
    }

    if (this.sortBy() === 'rating') {
      result.sort((a, b) => b.rating - a.rating);
    } else {
      result.sort((a, b) => a.name.localeCompare(b.name, 'es'));
    }

    return result;
  });

  protected onSearch(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.searchTerm.set(input.value);
  }

  protected onSortChange(event: Event): void {
    const select = event.target as HTMLSelectElement;
    this.sortBy.set(select.value === 'rating' ? 'rating' : 'name');
  }

  protected requestWithdrawal(playerId: string): void {
    this.pendingWithdrawalId.set(playerId);
  }

  protected cancelWithdrawal(): void {
    this.pendingWithdrawalId.set(null);
  }

  protected confirmWithdrawal(playerId: string): void {
    this.playerService.withdraw(playerId);
    this.pendingWithdrawalId.set(null);
  }
}
