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
  templateUrl: './tournament-detail.html',
  styleUrl: './tournament-detail.css',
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
