import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { TournamentsService } from './tournaments.service';

describe('TournamentsService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [TournamentsService],
    });
  });

  it('should return mock tournaments and look them up by id', async () => {
    const service = TestBed.inject(TournamentsService);
    const tournaments = await firstValueFrom(service.getAllTournaments());
    const tournament = await firstValueFrom(
      service.getTournamentById('madrid-open-2026'),
    );

    expect(tournaments).toHaveLength(2);
    expect(tournament?.name).toBe('Open Internacional de Madrid');
    await expect(
      firstValueFrom(service.getTournamentById('missing')),
    ).resolves.toBeUndefined();
  });
});
