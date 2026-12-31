import { Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { TournamentStatus, TournamentSystem } from '@matchess-app/contracts';
import { TournamentsService } from '../../services/tournaments.service';

@Component({
  imports: [RouterLink],
  selector: 'app-tournaments',
  standalone: true,
  templateUrl: './tournaments.html',
  styleUrl: './tournaments.css',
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
