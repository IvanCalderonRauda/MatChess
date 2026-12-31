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
  templateUrl: './register.html',
  styleUrl: './register.css',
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
