import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { GoogleSignInButton } from '../../components/google-sign-in-button/google-sign-in-button';
import { AUTH_CONFIG } from '../../config/auth-config';
import { AuthService } from '../../services/auth.service';
import { isSafeReturnUrl } from '../../utils/return-url.util';

@Component({
  imports: [ReactiveFormsModule, RouterLink, GoogleSignInButton],
  selector: 'app-login',
  standalone: true,
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login {
  private readonly formBuilder = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  readonly googleEnabled = AUTH_CONFIG.googleClientId.length > 0;

  readonly form = this.formBuilder.nonNullable.group({
    email: ['', [Validators.required, Validators.email, Validators.maxLength(254)]],
    password: ['', [Validators.required, Validators.maxLength(128)]],
  });

  readonly loading = signal(false);
  readonly formError = signal<string | null>(null);
  readonly googleError = signal<string | null>(null);

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.loading.set(true);
    this.formError.set(null);

    this.auth.login(this.form.getRawValue()).subscribe({
      next: () => this.goToTarget(),
      error: (error: unknown) => {
        this.loading.set(false);
        this.formError.set(this.describeError(error));
      },
    });
  }

  onGoogleToken(idToken: string): void {
    this.googleError.set(null);
    try {
      this.auth.loginWithGoogle(idToken);
      this.goToTarget();
    } catch (error: unknown) {
      this.googleError.set(this.describeError(error));
    }
  }

  private goToTarget(): void {
    const returnUrl = this.route.snapshot.queryParamMap.get('returnUrl');
    const target = isSafeReturnUrl(returnUrl) ? returnUrl : '/admin';
    void this.router.navigateByUrl(target);
  }

  private describeError(error: unknown): string {
    return error instanceof Error
      ? error.message
      : 'No se pudo iniciar sesión.';
  }
}
