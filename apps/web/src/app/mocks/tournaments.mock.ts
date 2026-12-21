import {
  GameResult,
  RoundStatus,
  TournamentStatus,
  TournamentSystem,
} from '@matchess-app/contracts';
import { Tournament } from '../models/tournament.model';

const madridPlayers = [
  { id: 'player-1', name: 'Iván Calderón', rating: 1842, title: 'CM' },
  { id: 'player-2', name: 'Lucía Herrera', rating: 1795 },
  { id: 'player-3', name: 'Mateo Ruiz', rating: 1720 },
];

const barcelonaPlayers = [
  { id: 'player-4', name: 'Sofía Martín', rating: 1910 },
  { id: 'player-5', name: 'Daniel Costa', rating: 1874 },
];

export const tournamentMocks: readonly Tournament[] = [
  {
    id: 'madrid-open-2026',
    name: 'Open Internacional de Madrid',
    date: '2026-12-12',
    venue: 'Madrid, España',
    status: TournamentStatus.IN_PROGRESS,
    system: TournamentSystem.SWISS,
    players: madridPlayers,
    rounds: [
      {
        number: 1,
        status: RoundStatus.FINISHED,
        pairings: [
          {
            board: 1,
            whitePlayer: madridPlayers[0],
            blackPlayer: madridPlayers[1],
            result: GameResult.WHITE_WIN,
          },
          {
            board: 2,
            whitePlayer: madridPlayers[2],
            result: GameResult.BYE,
          },
        ],
      },
      {
        number: 2,
        status: RoundStatus.PUBLISHED,
        pairings: [
          {
            board: 1,
            whitePlayer: madridPlayers[1],
            blackPlayer: madridPlayers[2],
            result: GameResult.PENDING,
          },
        ],
      },
    ],
    standings: [
      { player: madridPlayers[0], points: 1, tiebreak: 1 },
      { player: madridPlayers[1], points: 0, tiebreak: 0 },
      { player: madridPlayers[2], points: 1, tiebreak: 0 },
    ],
  },
  {
    id: 'barcelona-rapid-2026',
    name: 'Torneo Rápido de Barcelona',
    date: '2026-12-20',
    venue: 'Barcelona, España',
    status: TournamentStatus.DRAFT,
    system: TournamentSystem.ROUND_ROBIN,
    players: barcelonaPlayers,
    rounds: [
      {
        number: 1,
        status: RoundStatus.DRAFT,
        pairings: [
          {
            board: 1,
            whitePlayer: barcelonaPlayers[0],
            blackPlayer: barcelonaPlayers[1],
            result: GameResult.PENDING,
          },
        ],
      },
    ],
    standings: [
      { player: barcelonaPlayers[0], points: 0, tiebreak: 0 },
      { player: barcelonaPlayers[1], points: 0, tiebreak: 0 },
    ],
  },
];
