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
  styleUrl: './player-list.css',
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
