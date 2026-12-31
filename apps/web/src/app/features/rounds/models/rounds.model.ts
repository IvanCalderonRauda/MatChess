import { GameResult, RoundStatus } from '@matchess-app/contracts';

export interface PlayerRef {
  id: string;
  name: string;
  rating: number;
}

export interface Pairing {
  board: number;
  // null en la pieza que falta cuando la mesa es un descanso (bye).
  whitePlayer: PlayerRef | null;
  blackPlayer: PlayerRef | null;
  result: GameResult;
}

export interface Round {
  number: number;
  status: RoundStatus;
  pairings: readonly Pairing[];
}

export interface RoundsTournament {
  tournamentId: string;
  tournamentName: string;
  totalRounds: number;
  rounds: readonly Round[];
}

export const ROUND_STATUS_LABELS: Record<RoundStatus, string> = {
  [RoundStatus.DRAFT]: 'Borrador',
  [RoundStatus.PUBLISHED]: 'Publicada',
  [RoundStatus.FINISHED]: 'Finalizada',
};

export const GAME_RESULT_LABELS: Record<GameResult, string> = {
  [GameResult.PENDING]: 'Pendiente',
  [GameResult.WHITE_WIN]: '1 - 0',
  [GameResult.DRAW]: '½ - ½',
  [GameResult.BLACK_WIN]: '0 - 1',
  [GameResult.BYE]: 'Bye',
  [GameResult.WHITE_WIN_FORFEIT]: '1 - 0 (incomparecencia)',
  [GameResult.BLACK_WIN_FORFEIT]: '0 - 1 (incomparecencia)',
};
