import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { AuthLayout } from './auth-layout';

describe('AuthLayout', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AuthLayout],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  it('should render the routed auth content', () => {
    const fixture = TestBed.createComponent(AuthLayout);
    fixture.detectChanges();

    expect(
      (fixture.nativeElement as HTMLElement).querySelector('router-outlet'),
    ).toBeTruthy();
  });
});
