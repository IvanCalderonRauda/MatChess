import { Injectable } from '@angular/core';
import { Observable, delay, of, throwError } from 'rxjs';
import { Standings } from '../models/standings.model';
import { standingsMocks } from './standings.mock';

const MOCK_DELAY_MS = 400;

@Injectable({
  providedIn: 'root',
})
export class StandingsService {
  // MOCK TEMPORAL: sustituir por GET /tournaments/:id/standings.
  getStandings(tournamentId: string): Observable<Standings> {
    const standings = standingsMocks.find(
      (item) => item.tournamentId === tournamentId,
    );

    if (!standings) {
      return throwError(() => new Error('Torneo no encontrado')).pipe(
        delay(MOCK_DELAY_MS),
      );
    }

    return of(standings).pipe(delay(MOCK_DELAY_MS));
  }
}
