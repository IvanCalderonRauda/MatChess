import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { TournamentDetail } from './tournament-detail';

describe('TournamentDetail', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TournamentDetail],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  it('should render the tournament detail view', () => {
    const fixture = TestBed.createComponent(TournamentDetail);
    fixture.detectChanges();

    expect(
      (fixture.nativeElement as HTMLElement).querySelector('.page'),
    ).toBeTruthy();
  });
});
