import { GameResult, RoundStatus } from '@matchess-app/contracts';
import { RoundsTournament } from '../models/rounds.model';

// Mismo roster que el módulo de jugadores para mantener coherencia entre pantallas.
const madridPlayers = [
  { id: 'player-1', name: 'Iván Calderón', rating: 1842 },
  { id: 'player-2', name: 'Lucía Herrera', rating: 1795 },
  { id: 'player-3', name: 'Mateo Ruiz', rating: 1720 },
  { id: 'player-4', name: 'Sofía Martín', rating: 1910 },
  { id: 'player-5', name: 'Daniel Costa', rating: 1874 },
  { id: 'player-6', name: 'Elena Navarro', rating: 1650 },
  { id: 'player-7', name: 'Pablo Ortega', rating: 1580 },
  { id: 'player-8', name: 'Carmen Delgado', rating: 1765 },
];

const barcelonaPlayers = [
  { id: 'player-9', name: 'Javier Puig', rating: 1930 },
  { id: 'player-10', name: 'Nuria Vidal', rating: 1802 },
  { id: 'player-11', name: 'Marc Soler', rating: 1745 },
  { id: 'player-12', name: 'Laia Fernández', rating: 1620 },
];

// Rondas 1 a 3 finalizadas, ronda 4 publicada con resultados pendientes y
// ronda 5 en borrador sin pareos, para cubrir los tres estados del enum.
const madridRounds = [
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
        whitePlayer: madridPlayers[3],
        blackPlayer: madridPlayers[2],
        result: GameResult.DRAW,
      },
      {
        board: 3,
        whitePlayer: madridPlayers[4],
        blackPlayer: madridPlayers[7],
        result: GameResult.BLACK_WIN,
      },
      {
        board: 4,
        whitePlayer: madridPlayers[5],
        blackPlayer: madridPlayers[6],
        result: GameResult.WHITE_WIN,
      },
    ],
  },
  {
    number: 2,
    status: RoundStatus.FINISHED,
    pairings: [
      {
        board: 1,
        whitePlayer: madridPlayers[0],
        blackPlayer: madridPlayers[3],
        result: GameResult.DRAW,
      },
      {
        board: 2,
        whitePlayer: madridPlayers[4],
        blackPlayer: madridPlayers[1],
        result: GameResult.WHITE_WIN,
      },
      {
        board: 3,
        whitePlayer: madridPlayers[5],
        blackPlayer: madridPlayers[2],
        result: GameResult.BLACK_WIN,
      },
      {
        board: 4,
        whitePlayer: madridPlayers[7],
        blackPlayer: madridPlayers[6],
        result: GameResult.WHITE_WIN,
      },
    ],
  },
  {
    number: 3,
    status: RoundStatus.FINISHED,
    pairings: [
      {
        board: 1,
        whitePlayer: madridPlayers[3],
        blackPlayer: madridPlayers[0],
        result: GameResult.BLACK_WIN,
      },
      {
        board: 2,
        whitePlayer: madridPlayers[1],
        blackPlayer: madridPlayers[4],
        result: GameResult.DRAW,
      },
      {
        board: 3,
        whitePlayer: madridPlayers[2],
        blackPlayer: madridPlayers[7],
        result: GameResult.WHITE_WIN,
      },
      {
        board: 4,
        whitePlayer: madridPlayers[6],
        blackPlayer: madridPlayers[5],
        result: GameResult.BLACK_WIN,
      },
    ],
  },
  {
    number: 4,
    status: RoundStatus.PUBLISHED,
    pairings: [
      {
        board: 1,
        whitePlayer: madridPlayers[0],
        blackPlayer: madridPlayers[5],
        result: GameResult.PENDING,
      },
      {
        board: 2,
        whitePlayer: madridPlayers[3],
        blackPlayer: madridPlayers[4],
        result: GameResult.PENDING,
      },
      {
        board: 3,
        whitePlayer: madridPlayers[1],
        blackPlayer: madridPlayers[7],
        result: GameResult.PENDING,
      },
      {
        board: 4,
        whitePlayer: madridPlayers[2],
        blackPlayer: madridPlayers[6],
        result: GameResult.PENDING,
      },
    ],
  },
  {
    number: 5,
    status: RoundStatus.DRAFT,
    pairings: [],
  },
];

// Round robin con 4 jugadores: 3 rondas.
const barcelonaRounds = [
  {
    number: 1,
    status: RoundStatus.FINISHED,
    pairings: [
      {
        board: 1,
        whitePlayer: barcelonaPlayers[0],
        blackPlayer: barcelonaPlayers[1],
        result: GameResult.WHITE_WIN,
      },
      {
        board: 2,
        whitePlayer: barcelonaPlayers[2],
        blackPlayer: barcelonaPlayers[3],
        result: GameResult.DRAW,
      },
    ],
  },
  {
    number: 2,
    status: RoundStatus.FINISHED,
    pairings: [
      {
        board: 1,
        whitePlayer: barcelonaPlayers[1],
        blackPlayer: barcelonaPlayers[2],
        result: GameResult.BLACK_WIN,
      },
      {
        board: 2,
        whitePlayer: barcelonaPlayers[3],
        blackPlayer: barcelonaPlayers[0],
        result: GameResult.DRAW,
      },
    ],
  },
  {
    number: 3,
    status: RoundStatus.PUBLISHED,
    pairings: [
      {
        board: 1,
        whitePlayer: barcelonaPlayers[0],
        blackPlayer: barcelonaPlayers[2],
        result: GameResult.PENDING,
      },
      {
        board: 2,
        whitePlayer: barcelonaPlayers[1],
        blackPlayer: barcelonaPlayers[3],
        result: GameResult.PENDING,
      },
    ],
  },
];

// Datos mock en memoria, alineados con los ids de tournaments.mock.ts.
export const roundsMocks: readonly RoundsTournament[] = [
  {
    tournamentId: 'madrid-open-2026',
    tournamentName: 'Open Internacional de Madrid',
    totalRounds: 5,
    rounds: madridRounds,
  },
  {
    tournamentId: 'barcelona-rapid-2026',
    tournamentName: 'Torneo Rápido de Barcelona',
    totalRounds: 3,
    rounds: barcelonaRounds,
  },
];
