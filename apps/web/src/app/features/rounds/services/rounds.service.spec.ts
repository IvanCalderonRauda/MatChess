import { TestBed } from '@angular/core/testing';
import { GameResult, RoundStatus } from '@matchess-app/contracts';
import { RoundsService } from './rounds.service';

describe('RoundsService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [RoundsService],
    });
  });

  it('debería devolver el torneo con sus rondas', () => {
    const service = TestBed.inject(RoundsService);
    const tournament = service.getTournament('madrid-open-2026');

    expect(tournament?.tournamentName).toBe('Open Internacional de Madrid');
    expect(tournament?.rounds).toHaveLength(5);
  });

  it('debería devolver la ronda solicitada', () => {
    const service = TestBed.inject(RoundsService);
    const round = service.getRound('madrid-open-2026', 4);

    expect(round?.status).toBe(RoundStatus.PUBLISHED);
    expect(round?.pairings).toHaveLength(4);
  });

  it('debería devolver undefined para un torneo o ronda desconocidos', () => {
    const service = TestBed.inject(RoundsService);

    expect(service.getTournament('desconocido')).toBeUndefined();
    expect(service.getRound('madrid-open-2026', 99)).toBeUndefined();
  });

  it('debería actualizar una mesa sin modificar el resto', () => {
    const service = TestBed.inject(RoundsService);
    service.setResult('madrid-open-2026', 4, 1, GameResult.WHITE_WIN);

    const round = service.getRound('madrid-open-2026', 4);
    expect(round?.pairings[0].result).toBe(GameResult.WHITE_WIN);
    expect(round?.pairings[1].result).toBe(GameResult.PENDING);
    expect(round?.status).toBe(RoundStatus.PUBLISHED);
  });

  it('debería finalizar la ronda cuando todas las mesas tienen resultado', () => {
    const service = TestBed.inject(RoundsService);

    service.setResult('madrid-open-2026', 4, 1, GameResult.WHITE_WIN);
    service.setResult('madrid-open-2026', 4, 2, GameResult.DRAW);
    service.setResult('madrid-open-2026', 4, 3, GameResult.BLACK_WIN);
    service.setResult('madrid-open-2026', 4, 4, GameResult.WHITE_WIN);

    expect(service.getRound('madrid-open-2026', 4)?.status).toBe(
      RoundStatus.FINISHED,
    );
  });

  it('debería volver a PUBLICADA si una mesa vuelve a quedar pendiente', () => {
    const service = TestBed.inject(RoundsService);

    service.setResult('madrid-open-2026', 4, 1, GameResult.WHITE_WIN);
    service.setResult('madrid-open-2026', 4, 2, GameResult.DRAW);
    service.setResult('madrid-open-2026', 4, 3, GameResult.BLACK_WIN);
    service.setResult('madrid-open-2026', 4, 4, GameResult.WHITE_WIN);
    expect(service.getRound('madrid-open-2026', 4)?.status).toBe(
      RoundStatus.FINISHED,
    );

    service.setResult('madrid-open-2026', 4, 2, GameResult.PENDING);
    expect(service.getRound('madrid-open-2026', 4)?.status).toBe(
      RoundStatus.PUBLISHED,
    );
  });
});
