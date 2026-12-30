export type PlayerStatus = 'ACTIVE' | 'WITHDRAWN';

export interface Player {
  id: string;
  tournamentId: string;
  name: string;
  rating: number;
  club?: string;
  federation?: string;
  status: PlayerStatus;
}

export type PlayerInput = Omit<Player, 'id' | 'status'>;

export const PLAYER_STATUS_LABELS: Record<PlayerStatus, string> = {
  ACTIVE: 'Activo',
  WITHDRAWN: 'Retirado',
};
