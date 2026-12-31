import { Injectable, signal } from '@angular/core';
import { GameResult, RoundStatus } from '@matchess-app/contracts';
import { Pairing, Round, RoundsTournament } from '../models/rounds.model';
import { roundsMocks } from './rounds.mock';

@Injectable({
  providedIn: 'root',
})
export class RoundsService {
  // Datos mock en memoria; se sustituirán por llamadas al API de torneos.
  private readonly state = signal<readonly RoundsTournament[]>(roundsMocks);

  getTournament(tournamentId: string): RoundsTournament | undefined {
    return this.state().find((item) => item.tournamentId === tournamentId);
  }

  getRound(tournamentId: string, roundNumber: number): Round | undefined {
    return this.getTournament(tournamentId)?.rounds.find(
      (round) => round.number === roundNumber,
    );
  }

  setResult(
    tournamentId: string,
    roundNumber: number,
    board: number,
    result: GameResult,
  ): void {
    this.state.update((tournaments) =>
      tournaments.map((tournament) => {
        if (tournament.tournamentId !== tournamentId) {
          return tournament;
        }

        return {
          ...tournament,
          rounds: tournament.rounds.map((round) => {
            if (round.number !== roundNumber) {
              return round;
            }

            const pairings = round.pairings.map((pairing) =>
              pairing.board === board ? { ...pairing, result } : pairing,
            );

            return { ...round, pairings, status: resolveStatus(pairings) };
          }),
        };
      }),
    );
  }
}

// Recalcula el estado de la ronda a partir de sus mesas: queda finalizada
// cuando ninguna mesa tiene resultado pendiente; las rondas sin mesas siguen
// en borrador.
function resolveStatus(pairings: readonly Pairing[]): RoundStatus {
  if (pairings.length === 0) {
    return RoundStatus.DRAFT;
  }

  const hasPending = pairings.some(
    (pairing) => pairing.result === GameResult.PENDING,
  );

  return hasPending ? RoundStatus.PUBLISHED : RoundStatus.FINISHED;
}
