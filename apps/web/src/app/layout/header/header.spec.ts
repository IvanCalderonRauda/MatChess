import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Header } from './header';

describe('Header', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Header],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  it('should render the brand and accessible navigation', () => {
    const fixture = TestBed.createComponent(Header);
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('.brand')?.textContent).toContain('MatChess');
    expect(
      compiled.querySelector('nav[aria-label="Navegación principal"]'),
    ).toBeTruthy();
    expect(compiled.querySelectorAll('nav a')).toHaveLength(7);
    expect(compiled.querySelector('a[href="/torneos"]')).toBeTruthy();
    expect(compiled.querySelector('a[href="/perfil"]')).toBeTruthy();
    expect(compiled.querySelector('a[href="/login"]')).toBeTruthy();
  });
});
