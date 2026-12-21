import { Component } from '@angular/core';
import {
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { RouterLink } from '@angular/router';

@Component({
  imports: [ReactiveFormsModule, RouterLink],
  selector: 'app-register',
  standalone: true,
  template: `
    <section class="auth-card">
      <a class="brand" routerLink="/">MatChess</a>
      <h1>Crear cuenta</h1>
      <p class="intro">Regístrate para organizar y seguir torneos.</p>

      <form [formGroup]="form" (ngSubmit)="submit()">
        <div class="field">
          <label for="register-name">Nombre completo</label>
          <input
            id="register-name"
            type="text"
            autocomplete="name"
            formControlName="fullName"
          />
          @if (form.controls.fullName.touched && form.controls.fullName.hasError('required')) {
            <small class="error">El nombre es obligatorio.</small>
          } @else if (form.controls.fullName.touched && form.controls.fullName.hasError('minlength')) {
            <small class="error">Ingresa al menos 2 caracteres.</small>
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
          }
        </div>

        <button type="submit">Crear cuenta</button>
      </form>

      @if (submitted) {
        <p class="notice">Registro de demostración; aún no está conectado.</p>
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

    .auth-card {
      background: #fff;
      border: 1px solid #e2e8f0;
      border-radius: 1rem;
      padding: 2rem;
    }

    .brand {
      color: #059669;
      font-size: 1.125rem;
      font-weight: 800;
      text-decoration: none;
    }

    h1 {
      color: #0f172a;
      font-size: 1.75rem;
      margin: 1.5rem 0 0.25rem;
    }

    .intro,
    .switch-link {
      color: #64748b;
      font-size: 0.9rem;
    }

    form {
      display: grid;
      gap: 1rem;
      margin-top: 1.5rem;
    }

    .field {
      display: grid;
      gap: 0.4rem;
    }

    label {
      color: #334155;
      font-size: 0.875rem;
      font-weight: 600;
    }

    input {
      border: 1px solid #cbd5e1;
      border-radius: 0.5rem;
      font: inherit;
      padding: 0.7rem 0.8rem;
    }

    button {
      background: #059669;
      border: 0;
      border-radius: 0.5rem;
      color: #fff;
      cursor: pointer;
      font: inherit;
      font-weight: 600;
      margin-top: 0.5rem;
      padding: 0.75rem;
    }

    .error {
      color: #b91c1c;
    }

    .notice {
      color: #047857;
      font-size: 0.875rem;
    }

    a {
      color: #047857;
    }

    :host-context(.dark) .auth-card {
      background: #0f131c;
      border-color: #1e293b;
    }

    :host-context(.dark) h1,
    :host-context(.dark) label {
      color: #f8fafc;
    }
  `,
})
export class Register {
  readonly form = new FormGroup({
    fullName: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.minLength(2)],
    }),
    email: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.email],
    }),
    password: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.minLength(8)],
    }),
  });
  submitted = false;

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.submitted = true;
  }
}
