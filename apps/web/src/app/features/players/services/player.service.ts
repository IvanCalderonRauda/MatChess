import { Injectable, signal } from '@angular/core';
import { Player, PlayerInput } from '../models/player.model';

// Datos mock en memoria: 8 jugadores para el torneo '1' y 4 para el torneo '2'.
const initialPlayers: readonly Player[] = [
  {
    id: 'player-1',
    tournamentId: '1',
    name: 'Iván Calderón',
    rating: 1842,
    club: 'Club Ajedrez Madrid',
    federation: 'FEDA',
    status: 'ACTIVE',
  },
  {
    id: 'player-2',
    tournamentId: '1',
    name: 'Lucía Herrera',
    rating: 1795,
    club: 'Club Ajedrez Alcalá',
    federation: 'FEDA',
    status: 'ACTIVE',
  },
  {
    id: 'player-3',
    tournamentId: '1',
    name: 'Mateo Ruiz',
    rating: 1720,
    club: 'Club Ajedrez Madrid',
    federation: 'FEDA',
    status: 'ACTIVE',
  },
  {
    id: 'player-4',
    tournamentId: '1',
    name: 'Sofía Martín',
    rating: 1910,
    club: 'Club Ajedrez Vallecas',
    federation: 'FEDA',
    status: 'ACTIVE',
  },
  {
    id: 'player-5',
    tournamentId: '1',
    name: 'Daniel Costa',
    rating: 1874,
    club: 'Club Ajedrez Getafe',
    federation: 'FEDA',
    status: 'ACTIVE',
  },
  {
    id: 'player-6',
    tournamentId: '1',
    name: 'Elena Navarro',
    rating: 1650,
    club: 'Club Ajedrez Leganés',
    federation: 'FEDA',
    status: 'ACTIVE',
  },
  {
    id: 'player-7',
    tournamentId: '1',
    name: 'Pablo Ortega',
    rating: 1580,
    club: 'Club Ajedrez Alcorcón',
    federation: 'FEDA',
    status: 'ACTIVE',
  },
  {
    id: 'player-8',
    tournamentId: '1',
    name: 'Carmen Delgado',
    rating: 1765,
    club: 'Club Ajedrez Madrid',
    federation: 'FEDA',
    status: 'ACTIVE',
  },
  {
    id: 'player-9',
    tournamentId: '2',
    name: 'Javier Puig',
    rating: 1930,
    club: 'Club Escacs Barcelona',
    federation: 'FCAT',
    status: 'ACTIVE',
  },
  {
    id: 'player-10',
    tournamentId: '2',
    name: 'Nuria Vidal',
    rating: 1802,
    club: 'Club Escacs Sabadell',
    federation: 'FCAT',
    status: 'ACTIVE',
  },
  {
    id: 'player-11',
    tournamentId: '2',
    name: 'Marc Soler',
    rating: 1745,
    club: 'Club Escacs Terrassa',
    federation: 'FCAT',
    status: 'ACTIVE',
  },
  {
    id: 'player-12',
    tournamentId: '2',
    name: 'Laia Fernández',
    rating: 1620,
    club: 'Club Escacs Barcelona',
    federation: 'FCAT',
    status: 'ACTIVE',
  },
];

@Injectable({
  providedIn: 'root',
})
export class PlayerService {
  private readonly playersState = signal<readonly Player[]>(initialPlayers);
  readonly players = this.playersState.asReadonly();

  // Contador simple para ids nuevos; los mocks ya ocupan hasta player-12.
  private nextId = initialPlayers.length + 1;

  getByTournament(tournamentId: string): readonly Player[] {
    return this.playersState().filter(
      (player) => player.tournamentId === tournamentId,
    );
  }

  getById(id: string): Player | undefined {
    return this.playersState().find((player) => player.id === id);
  }

  create(input: PlayerInput): Player {
    const player: Player = {
      ...input,
      id: `player-${this.nextId++}`,
      status: 'ACTIVE',
    };
    this.playersState.update((players) => [...players, player]);
    return player;
  }

  update(id: string, changes: Partial<PlayerInput>): Player | undefined {
    let updated: Player | undefined;

    this.playersState.update((players) => {
      const nextPlayers: Player[] = [];
      // Recorrido clásico para reemplazar solo el jugador afectado y conservar el resto.
      for (const player of players) {
        if (player.id === id) {
          const updatedPlayer: Player = { ...player, ...changes };
          updated = updatedPlayer;
          nextPlayers.push(updatedPlayer);
        } else {
          nextPlayers.push(player);
        }
      }
      return nextPlayers;
    });

    return updated;
  }

  withdraw(id: string): Player | undefined {
    let withdrawn: Player | undefined;

    this.playersState.update((players) => {
      const nextPlayers: Player[] = [];
      for (const player of players) {
        if (player.id === id) {
          const withdrawnPlayer: Player = { ...player, status: 'WITHDRAWN' };
          withdrawn = withdrawnPlayer;
          nextPlayers.push(withdrawnPlayer);
        } else {
          nextPlayers.push(player);
        }
      }
      return nextPlayers;
    });

    return withdrawn;
  }
}
