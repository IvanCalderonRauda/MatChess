import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { RoundDetail } from './round-detail';

describe('RoundDetail', () => {
  let tournamentId: string;
  let roundNumber: string;

  beforeEach(async () => {
    tournamentId = 'madrid-open-2026';
    roundNumber = '4';
    await TestBed.configureTestingModule({
      imports: [RoundDetail],
      providers: [
        provideRouter([]),
        {
          provide: ActivatedRoute,
          useValue: {
            parent: {
              paramMap: of({
                get: (key: string): string | null =>
                  key === 'id' ? tournamentId : null,
              }),
            },
            paramMap: of({
              get: (key: string): string | null =>
                key === 'roundNumber' ? roundNumber : null,
            }),
          },
        },
      ],
    }).compileComponents();
  });

  it('debería mostrar las mesas de la ronda publicada', () => {
    const fixture = TestBed.createComponent(RoundDetail);
    fixture.detectChanges();

    const element = fixture.nativeElement as HTMLElement;
    expect(element.textContent).toContain('Ronda 4');
    expect(element.textContent).toContain('Open Internacional de Madrid');
    expect(element.textContent).toContain('Publicada');
    expect(element.querySelectorAll('.board')).toHaveLength(4);
  });

  it('debería registrar resultados y finalizar la ronda al completar todas las mesas', () => {
    const fixture = TestBed.createComponent(RoundDetail);
    fixture.detectChanges();

    const element = fixture.nativeElement as HTMLElement;
    const selects = Array.from(
      element.querySelectorAll<HTMLSelectElement>('select'),
    );
    expect(selects).toHaveLength(4);

    for (const select of selects) {
      select.value = 'DRAW';
      select.dispatchEvent(new Event('change'));
    }
    fixture.detectChanges();

    expect(element.textContent).toContain('Finalizada');
  });

  it('debería mostrar un mensaje para una ronda desconocida', () => {
    roundNumber = '99';
    const fixture = TestBed.createComponent(RoundDetail);
    fixture.detectChanges();

    const element = fixture.nativeElement as HTMLElement;
    expect(element.textContent).toContain('No se encontró la ronda solicitada');
    expect(element.querySelectorAll('.board')).toHaveLength(0);
  });
});
