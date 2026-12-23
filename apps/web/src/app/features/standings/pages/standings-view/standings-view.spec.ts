import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { StandingsView } from './standings-view';

// El mock del servicio responde tras 400 ms; se espera algo más para el asentado.
const waitForMockDelay = (): Promise<void> =>
  new Promise((resolve) => setTimeout(resolve, 450));

describe('StandingsView', () => {
  let currentId: string;

  beforeEach(async () => {
    currentId = '1';
    await TestBed.configureTestingModule({
      imports: [StandingsView],
      providers: [
        provideRouter([]),
        {
          provide: ActivatedRoute,
          useValue: {
            paramMap: of({
              get: (key: string): string | null =>
                key === 'tournamentId' ? currentId : null,
            }),
          },
        },
      ],
    }).compileComponents();
  });

  it('debería mostrar la carga y luego la clasificación del torneo 1', async () => {
    currentId = '1';
    const fixture = TestBed.createComponent(StandingsView);
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Cargando clasificación');

    await waitForMockDelay();
    fixture.detectChanges();

    const element = fixture.nativeElement as HTMLElement;
    expect(element.textContent).toContain('Clasificación tras la ronda 3 de 5');
    expect(element.querySelectorAll('tbody tr')).toHaveLength(10);
  });

  it('debería mostrar el badge Final en un torneo terminado', async () => {
    currentId = '2';
    const fixture = TestBed.createComponent(StandingsView);
    await waitForMockDelay();
    fixture.detectChanges();

    const element = fixture.nativeElement as HTMLElement;
    expect(element.textContent).toContain('Final');
    expect(element.querySelectorAll('tbody tr')).toHaveLength(6);
  });

  it('debería mostrar un mensaje de error para un id desconocido', async () => {
    currentId = 'desconocido';
    const fixture = TestBed.createComponent(StandingsView);
    await waitForMockDelay();
    fixture.detectChanges();

    const element = fixture.nativeElement as HTMLElement;
    expect(element.textContent).toContain('Clasificación no disponible');
    expect(element.querySelectorAll('tbody tr')).toHaveLength(0);
  });

  it('debería filtrar jugadores por nombre sin distinguir mayúsculas ni acentos', async () => {
    currentId = '1';
    const fixture = TestBed.createComponent(StandingsView);
    await waitForMockDelay();
    fixture.detectChanges();

    const input = fixture.nativeElement.querySelector(
      'input',
    ) as HTMLInputElement;
    input.value = 'calderon';
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    const element = fixture.nativeElement as HTMLElement;
    expect(element.querySelectorAll('tbody tr')).toHaveLength(1);
    expect(element.textContent).toContain('Iván Calderón');
  });
});
