import { TiebreakCode } from '@matchess-app/contracts';

export interface StandingRow {
  rank: number;
  playerName: string;
  rating: number;
  club?: string;
  points: number;
  gamesPlayed: number;
  tiebreakValues: Partial<Record<TiebreakCode, number>>;
}

export interface Standings {
  tournamentId: string;
  tournamentName: string;
  roundsPlayed: number;
  totalRounds: number;
  tiebreaks: readonly TiebreakCode[];
  rows: readonly StandingRow[];
}

// Unificar con el diccionario de torneos cuando ese módulo se mergee.
export const TIEBREAK_COLUMN_LABELS: Record<TiebreakCode, string> = {
  [TiebreakCode.BUCHHOLZ]: 'Buchholz',
  [TiebreakCode.BUCHHOLZ_CUT_1]: 'Buchholz-1',
  [TiebreakCode.MEDIAN_BUCHHOLZ]: 'Buchholz Med.',
  [TiebreakCode.SONNEBORN_BERGER]: 'S-B',
  [TiebreakCode.PROGRESSIVE]: 'Progresivo',
  [TiebreakCode.DIRECT_ENCOUNTER]: 'Enc. directo',
  [TiebreakCode.WINS]: 'Victorias',
  [TiebreakCode.BLACK_GAMES]: 'Negras',
};
