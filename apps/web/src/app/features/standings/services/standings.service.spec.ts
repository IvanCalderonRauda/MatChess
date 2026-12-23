import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { StandingsService } from './standings.service';

describe('StandingsService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [StandingsService],
    });
  });

  it('debería devolver la clasificación del torneo 1 (10 jugadores, 3 desempates, ronda 3 de 5)', async () => {
    const service = TestBed.inject(StandingsService);
    const standings = await firstValueFrom(service.getStandings('1'));

    expect(standings.rows).toHaveLength(10);
    expect(standings.tiebreaks).toHaveLength(3);
    expect(standings.roundsPlayed).toBe(3);
    expect(standings.totalRounds).toBe(5);
  });

  it('debería devolver la clasificación terminada del torneo 2 (6 jugadores, 5 de 5)', async () => {
    const service = TestBed.inject(StandingsService);
    const standings = await firstValueFrom(service.getStandings('2'));

    expect(standings.rows).toHaveLength(6);
    expect(standings.roundsPlayed).toBe(5);
    expect(standings.totalRounds).toBe(5);
  });

  it('debería rechazar con un mensaje legible para un id desconocido', async () => {
    const service = TestBed.inject(StandingsService);

    await expect(
      firstValueFrom(service.getStandings('inexistente')),
    ).rejects.toThrow('Torneo no encontrado');
  });
});
