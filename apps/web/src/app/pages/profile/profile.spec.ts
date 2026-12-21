import { TestBed } from '@angular/core/testing';
import { Profile } from './profile';

describe('Profile', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Profile],
    }).compileComponents();
  });

  it('should render the user profile', () => {
    const fixture = TestBed.createComponent(Profile);
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('h1')?.textContent).toContain('Mi perfil');
    expect(compiled.querySelector('.profile-card')).toBeTruthy();
  });
});
