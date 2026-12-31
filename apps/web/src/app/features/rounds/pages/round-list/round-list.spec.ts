import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { RoundList } from './round-list';

describe('RoundList', () => {
  let tournamentId: string;

  beforeEach(async () => {
    tournamentId = 'madrid-open-2026';
    await TestBed.configureTestingModule({
      imports: [RoundList],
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
          },
        },
      ],
    }).compileComponents();
  });

  it('debería listar las rondas del torneo con su estado', () => {
    const fixture = TestBed.createComponent(RoundList);
    fixture.detectChanges();

    const element = fixture.nativeElement as HTMLElement;
    expect(element.textContent).toContain('Open Internacional de Madrid');
    expect(element.querySelectorAll('.round-card')).toHaveLength(5);
    expect(element.textContent).toContain('Finalizada');
    expect(element.textContent).toContain('Borrador');
  });

  it('debería mostrar un mensaje para un torneo desconocido', () => {
    tournamentId = 'desconocido';
    const fixture = TestBed.createComponent(RoundList);
    fixture.detectChanges();

    const element = fixture.nativeElement as HTMLElement;
    expect(element.textContent).toContain(
      'No se encontró el torneo solicitado',
    );
    expect(element.querySelectorAll('.round-card')).toHaveLength(0);
  });
});
