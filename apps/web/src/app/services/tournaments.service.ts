import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { tournamentMocks } from '../mocks/tournaments.mock';
import { Tournament } from '../models/tournament.model';

@Injectable({
  providedIn: 'root',
})
export class TournamentsService {
  getAllTournaments(): Observable<readonly Tournament[]> {
    return of(tournamentMocks);
  }

  getTournamentById(id: string): Observable<Tournament | undefined> {
    return of(tournamentMocks.find((tournament) => tournament.id === id));
  }
}
