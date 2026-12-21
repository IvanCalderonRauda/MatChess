import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Tournaments } from './tournaments';

describe('Tournaments', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Tournaments],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  it('should render the tournament list', () => {
    const fixture = TestBed.createComponent(Tournaments);
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('h1')?.textContent).toContain('Torneos');
    expect(compiled.querySelectorAll('.tournament-card')).toHaveLength(2);
  });
});
