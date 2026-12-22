import { Component, inject, signal } from '@angular/core';
import {
  AbstractControl,
  FormBuilder,
  ReactiveFormsModule,
  ValidationErrors,
  ValidatorFn,
  Validators,
} from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { GoogleSignInButton } from '../../components/google-sign-in-button/google-sign-in-button';
import { AUTH_CONFIG } from '../../config/auth-config';
import { AuthService } from '../../services/auth.service';
import { isSafeReturnUrl } from '../../utils/return-url.util';

/** Requiere una longitud mínima después de aplicar trim (ignora espacios). */
const trimmedMinLength = (minLength: number): ValidatorFn => {
  return (control: AbstractControl): ValidationErrors | null => {
    const value = typeof control.value === 'string' ? control.value.trim() : '';
    if (value.length >= minLength) {
      return null;
    }
    return {
      trimmedMinLength: {
        requiredLength: minLength,
        actualLength: value.length,
      },
    };
  };
};

/** Valida que confirmar contraseña coincida con la contraseña. */
const passwordsMatch: ValidatorFn = (group: AbstractControl): ValidationErrors | null => {
  const password = group.get('password')?.value;
  const confirmPassword = group.get('confirmPassword')?.value;

  if (
    typeof confirmPassword === 'string' &&
    confirmPassword.length > 0 &&
    password !== confirmPassword
  ) {
    return { passwordsMismatch: true };
  }

  return null;
};

@Component({
  imports: [ReactiveFormsModule, RouterLink, GoogleSignInButton],
  selector: 'app-register',
  standalone: true,
  template: `
    <section class="auth-card">
      <a class="brand" routerLink="/">MatChess</a>
      <h1>Crear cuenta</h1>
      <p class="intro">Regístrate para organizar y seguir torneos.</p>

      <form class="form" [formGroup]="form" (ngSubmit)="submit()">
        <div class="field">
          <label for="register-name">Nombre completo</label>
          <input
            id="register-name"
            type="text"
            autocomplete="name"
            formControlName="name"
          />
          @if (form.controls.name.touched && form.controls.name.hasError('required')) {
            <small class="error">El nombre es obligatorio.</small>
          } @else if (form.controls.name.touched && form.controls.name.hasError('trimmedMinLength')) {
            <small class="error">Ingresa al menos 2 caracteres.</small>
          } @else if (form.controls.name.touched && form.controls.name.hasError('maxlength')) {
            <small class="error">El nombre es demasiado largo.</small>
          }
        </div>

        <div class="field">
          <label for="register-email">Correo electrónico</label>
          <input
            id="register-email"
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
          <label for="register-password">Contraseña</label>
          <input
            id="register-password"
            type="password"
            autocomplete="new-password"
            formControlName="password"
          />
          @if (form.controls.password.touched && form.controls.password.hasError('required')) {
            <small class="error">La contraseña es obligatoria.</small>
          } @else if (form.controls.password.touched && form.controls.password.hasError('minlength')) {
            <small class="error">Debe tener al menos 8 caracteres.</small>
          } @else if (form.controls.password.touched && form.controls.password.hasError('maxlength')) {
            <small class="error">La contraseña es demasiado larga.</small>
          }
        </div>

        <div class="field">
          <label for="register-confirm-password">Confirmar contraseña</label>
          <input
            id="register-confirm-password"
            type="password"
            autocomplete="new-password"
            formControlName="confirmPassword"
          />
          @if (form.controls.confirmPassword.touched && form.controls.confirmPassword.hasError('required')) {
            <small class="error">Confirma tu contraseña.</small>
          } @else if (form.controls.confirmPassword.touched && form.hasError('passwordsMismatch')) {
            <small class="error">Las contraseñas no coinciden.</small>
          }
        </div>

        @if (formError()) {
          <p class="error form-error">{{ formError() }}</p>
        }

        <button class="btn btn-primary" type="submit" [disabled]="loading()">
          {{ loading() ? 'Creando cuenta…' : 'Crear cuenta' }}
        </button>
      </form>

      @if (googleEnabled) {
        <div class="divider" aria-hidden="true"><span>o</span></div>
        <app-google-sign-in-button (googleToken)="onGoogleToken($event)" />
        <p class="google-hint">Con Google no hace falta crear una contraseña.</p>
        @if (googleError()) {
          <p class="error">{{ googleError() }}</p>
        }
      }

      <p class="switch-link">
        ¿Ya tienes cuenta? <a routerLink="/login">Inicia sesión</a>
      </p>
    </section>
  `,
  styles: `
    :host {
      display: block;
    }
  `,
})
export class Register {
  private readonly formBuilder = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  readonly googleEnabled = AUTH_CONFIG.googleClientId.length > 0;

  readonly form = this.formBuilder.nonNullable.group(
    {
      name: [
        '',
        [Validators.required, trimmedMinLength(2), Validators.maxLength(100)],
      ],
      email: [
        '',
        [Validators.required, Validators.email, Validators.maxLength(254)],
      ],
      password: [
        '',
        [Validators.required, Validators.minLength(8), Validators.maxLength(128)],
      ],
      confirmPassword: ['', [Validators.required]],
    },
    { validators: passwordsMatch },
  );

  readonly loading = signal(false);
  readonly formError = signal<string | null>(null);
  readonly googleError = signal<string | null>(null);

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const raw = this.form.getRawValue();
    // La contraseña de confirmación NUNCA se envía ni se guarda, y no se
    // envía rol: el rol lo asigna el sistema.
    this.loading.set(true);
    this.formError.set(null);

    this.auth
      .register({
        name: raw.name.trim(),
        email: raw.email.trim().toLowerCase(),
        password: raw.password,
      })
      .subscribe({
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
      : 'No se pudo completar el registro.';
  }
}
