import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { RoundStatus } from '@matchess-app/contracts';
import { EMPTY, map } from 'rxjs';
import { ROUND_STATUS_LABELS } from '../../models/rounds.model';
import { RoundsService } from '../../services/rounds.service';

@Component({
  selector: 'app-round-list',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './round-list.html',
  styleUrl: './round-list.css',
})
export class RoundList {
  private readonly route = inject(ActivatedRoute);
  private readonly roundsService = inject(RoundsService);

  protected readonly RoundStatus = RoundStatus;
  protected readonly statusLabels = ROUND_STATUS_LABELS;

  // El id del torneo vive en la ruta padre /torneos/:id/rondas.
  readonly tournamentId = toSignal(
    (this.route.parent?.paramMap ?? EMPTY).pipe(
      map((params) => params.get('id') ?? ''),
    ),
    { initialValue: '' },
  );

  protected readonly tournament = computed(() =>
    this.roundsService.getTournament(this.tournamentId()),
  );
}
