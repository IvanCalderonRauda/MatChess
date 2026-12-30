import { TestBed } from '@angular/core/testing';
import { TiebreakCode } from '@matchess-app/contracts';
import { StandingRow } from '../../models/standings.model';
import { formatPoints } from '../../standings.util';
import { StandingsTable } from './standings-table';

describe('StandingsTable', () => {
  const tiebreaks = [TiebreakCode.BUCHHOLZ, TiebreakCode.WINS];
  const rows: StandingRow[] = [
    {
      rank: 1,
      playerName: 'Iván Calderón',
      rating: 1842,
      points: 3.5,
      gamesPlayed: 4,
      tiebreakValues: {
        [TiebreakCode.BUCHHOLZ]: 5,
        [TiebreakCode.WINS]: 3,
      },
    },
    {
      rank: 4,
      playerName: 'Carmen Ibáñez',
      rating: 1630,
      points: 0.5,
      gamesPlayed: 4,
      tiebreakValues: {
        [TiebreakCode.BUCHHOLZ]: 2,
        [TiebreakCode.WINS]: 0,
      },
    },
  ];

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [StandingsTable],
    }).compileComponents();
  });

  it('debería renderizar una fila por jugador y una columna por desempate', () => {
    const fixture = TestBed.createComponent(StandingsTable);
    fixture.componentRef.setInput('rows', rows);
    fixture.componentRef.setInput('tiebreaks', tiebreaks);
    fixture.detectChanges();

    const table = fixture.nativeElement as HTMLElement;
    expect(table.querySelectorAll('tbody tr')).toHaveLength(2);
    expect(table.querySelectorAll('thead th')).toHaveLength(5 + tiebreaks.length);
  });

  it('debería formatear los medios puntos con ½ y resaltar el podio', () => {
    expect(formatPoints(3.5)).toBe('3½');
    expect(formatPoints(0.5)).toBe('½');
    expect(formatPoints(2)).toBe('2');

    const fixture = TestBed.createComponent(StandingsTable);
    fixture.componentRef.setInput('rows', rows);
    fixture.componentRef.setInput('tiebreaks', tiebreaks);
    fixture.detectChanges();

    const table = fixture.nativeElement as HTMLElement;
    const firstRow = table.querySelector('tbody tr');
    expect(firstRow?.classList.contains('podium')).toBe(true);
    expect(firstRow?.querySelector('.points')?.textContent).toBe('3½');
  });
});
