import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { GameResult, RoundStatus } from '@matchess-app/contracts';
import { EMPTY, map } from 'rxjs';
import {
  GAME_RESULT_LABELS,
  Pairing,
  ROUND_STATUS_LABELS,
} from '../../models/rounds.model';
import { RoundsService } from '../../services/rounds.service';

// Resultados seleccionables en una mesa con ambos jugadores; el bye se
// asigna automáticamente a las mesas con un solo jugador.
const SELECTABLE_RESULTS: readonly GameResult[] = [
  GameResult.PENDING,
  GameResult.WHITE_WIN,
  GameResult.DRAW,
  GameResult.BLACK_WIN,
  GameResult.WHITE_WIN_FORFEIT,
  GameResult.BLACK_WIN_FORFEIT,
];

@Component({
  selector: 'app-round-detail',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './round-detail.html',
  styleUrl: './round-detail.css',
})
export class RoundDetail {
  private readonly route = inject(ActivatedRoute);
  private readonly roundsService = inject(RoundsService);

  protected readonly RoundStatus = RoundStatus;
  protected readonly resultLabels = GAME_RESULT_LABELS;
  protected readonly roundStatusLabels = ROUND_STATUS_LABELS;
  protected readonly resultOptions = SELECTABLE_RESULTS;

  // El id del torneo vive en la ruta padre /torneos/:id/rondas.
  readonly tournamentId = toSignal(
    (this.route.parent?.paramMap ?? EMPTY).pipe(
      map((params) => params.get('id') ?? ''),
    ),
    { initialValue: '' },
  );

  readonly roundNumber = toSignal(
    this.route.paramMap.pipe(
      map((params) => Number(params.get('roundNumber'))),
    ),
    { initialValue: Number.NaN },
  );

  protected readonly tournamentName = computed(
    () =>
      this.roundsService.getTournament(this.tournamentId())?.tournamentName ??
      '',
  );

  protected readonly round = computed(() => {
    const number = this.roundNumber();
    if (!Number.isInteger(number) || number <= 0) {
      return undefined;
    }
    return this.roundsService.getRound(this.tournamentId(), number);
  });

  protected isBye(pairing: Pairing): boolean {
    return pairing.whitePlayer === null || pairing.blackPlayer === null;
  }

  protected onResultChange(pairing: Pairing, event: Event): void {
    const select = event.target as HTMLSelectElement;
    this.roundsService.setResult(
      this.tournamentId(),
      this.roundNumber(),
      pairing.board,
      select.value as GameResult,
    );
  }
}
