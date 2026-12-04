import { TestBed } from '@angular/core/testing';
import { Footer } from './footer';

describe('Footer', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Footer],
    }).compileComponents();
  });

  it('should show the current year in the copyright', () => {
    const fixture = TestBed.createComponent(Footer);
    fixture.detectChanges();

    const currentYear = new Date().getFullYear().toString();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('footer')?.textContent).toContain(currentYear);
  });
});
