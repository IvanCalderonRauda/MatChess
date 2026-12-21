import {
  GameResult,
  RoundStatus,
  TournamentStatus,
  TournamentSystem,
} from '@matchess-app/contracts';

export interface Player {
  id: string;
  name: string;
  rating: number;
  title?: string;
}

export interface Pairing {
  board: number;
  whitePlayer: Player;
  blackPlayer?: Player;
  result: GameResult;
}

export interface Round {
  number: number;
  status: RoundStatus;
  pairings: readonly Pairing[];
}

export interface Standing {
  player: Player;
  points: number;
  tiebreak: number;
}

export interface Tournament {
  id: string;
  name: string;
  date: string;
  venue: string;
  status: TournamentStatus;
  system: TournamentSystem;
  players: readonly Player[];
  rounds: readonly Round[];
  standings: readonly Standing[];
}
