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
  template: `
    <section class="auth-card">
      <a class="brand" routerLink="/">MatChess</a>
      <h1>Iniciar sesión</h1>
      <p class="intro">Accede a tu espacio de torneos.</p>

      <form class="form" [formGroup]="form" (ngSubmit)="submit()">
        <div class="field">
          <label for="login-email">Correo electrónico</label>
          <input
            id="login-email"
            type="email"
            autocomplete="email"
            formControlName="email"
          />
          @if (form.controls.email.touched && form.controls.email.hasError('required')) {
            <small class="error">El correo es obligatorio.</small>
          } @else if (form.controls.email.touched && form.controls.email.hasError('email')) {
            <small class="error">Ingresa un correo válido.</small>
          } @else if (form.controls.email.touched && form.controls.email.hasError('maxlength')) {
            <small class="error">El correo es demasiado largo.</small>
          }
        </div>

        <div class="field">
          <label for="login-password">Contraseña</label>
          <input
            id="login-password"
            type="password"
            autocomplete="current-password"
            formControlName="password"
          />
          @if (form.controls.password.touched && form.controls.password.hasError('required')) {
            <small class="error">La contraseña es obligatoria.</small>
          } @else if (form.controls.password.touched && form.controls.password.hasError('maxlength')) {
            <small class="error">La contraseña es demasiado larga.</small>
          }
        </div>

        @if (formError()) {
          <p class="error form-error">{{ formError() }}</p>
        }

        <button class="btn btn-primary" type="submit" [disabled]="loading()">
          {{ loading() ? 'Entrando…' : 'Entrar' }}
        </button>
      </form>

      @if (googleEnabled) {
        <div class="divider" aria-hidden="true"><span>o</span></div>
        <app-google-sign-in-button (googleToken)="onGoogleToken($event)" />
        @if (googleError()) {
          <p class="error">{{ googleError() }}</p>
        }
      }

      <p class="switch-link">
        ¿No tienes cuenta? <a routerLink="/register">Regístrate</a>
      </p>
    </section>
  `,
  styles: `
    :host {
      display: block;
    }
  `,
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
