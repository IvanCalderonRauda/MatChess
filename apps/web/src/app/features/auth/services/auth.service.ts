import { Injectable, computed, inject, signal } from '@angular/core';
import { delay, map, of, throwError, type Observable } from 'rxjs';
import {
  AuthSession,
  LoginCredentials,
  RegisterData,
  User,
  UserRole,
} from '../models/auth.model';
import { GoogleAuthService } from './google-auth.service';

const STORAGE_KEY = 'matchess-session';
const MOCK_DELAY_MS = 400;

/**
 * MOCK TEMPORAL: sustituir por llamada a la API; no guardar contraseñas en el
 * cliente. Estos usuarios y contraseñas solo existen para probar el flujo
 * mientras no hay backend.
 */
const MOCK_USERS: readonly User[] = [
  {
    id: 'u-admin',
    name: 'Persona Administradora',
    email: 'admin@matchess.test',
    role: 'ADMIN',
    provider: 'LOCAL',
  },
  {
    id: 'u-organizer',
    name: 'Persona Organizadora',
    email: 'organizer@matchess.test',
    role: 'ORGANIZER',
    provider: 'LOCAL',
  },
];

// Contraseñas de desarrollo asociadas a cada correo mock.
const MOCK_PASSWORDS: Readonly<Record<string, string>> = {
  'admin@matchess.test': 'admin123',
  'organizer@matchess.test': 'organizer123',
};

interface StoredSession {
  token: string;
  user: User;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly googleAuth = inject(GoogleAuthService);

  private readonly session = signal<AuthSession | null>(this.restoreSession());

  readonly currentUser = computed(() => this.session()?.user ?? null);
  readonly isAuthenticated = computed(() => this.session() !== null);
  readonly isAdmin = computed(() => this.currentUser()?.role === 'ADMIN');

  login(credentials: LoginCredentials): Observable<User> {
    const email = credentials.email.trim().toLowerCase();
    const password = MOCK_PASSWORDS[email];

    // Mensaje genérico: no se revela si falló el correo o la contraseña.
    if (password === undefined || password !== credentials.password) {
      return throwError(
        () => new Error('Correo o contraseña incorrectos'),
      ).pipe(delay(MOCK_DELAY_MS));
    }

    const user = MOCK_USERS.find((candidate) => candidate.email === email);
    if (!user) {
      return throwError(
        () => new Error('Correo o contraseña incorrectos'),
      ).pipe(delay(MOCK_DELAY_MS));
    }

    return of(user).pipe(
      delay(MOCK_DELAY_MS),
      map((found) => {
        this.createSession(found, 'mock-token-local');
        return found;
      }),
    );
  }

  register(data: RegisterData): Observable<User> {
    const name = data.name.trim();
    const email = data.email.trim().toLowerCase();

    const emailTaken = MOCK_USERS.some(
      (candidate) => candidate.email === email,
    );
    if (emailTaken) {
      // Mensaje neutro: no se confirma si el correo ya está registrado.
      return throwError(
        () => new Error('No fue posible crear la cuenta con esos datos.'),
      ).pipe(delay(MOCK_DELAY_MS));
    }

    // El rol lo asigna el sistema, nunca el cliente.
    const user: User = {
      id: `u-${Date.now()}`,
      name,
      email,
      role: 'ORGANIZER',
      provider: 'LOCAL',
    };

    return of(user).pipe(
      delay(MOCK_DELAY_MS),
      map((created) => {
        this.createSession(created, 'mock-token-local');
        return created;
      }),
    );
  }

  loginWithGoogle(idToken: string): User {
    const payload = this.decodeJwtPayload(idToken);

    const email =
      typeof payload['email'] === 'string'
        ? payload['email'].trim().toLowerCase()
        : '';
    const name = typeof payload['name'] === 'string' ? payload['name'] : '';
    const picture =
      typeof payload['picture'] === 'string' ? payload['picture'] : undefined;

    if (!email) {
      throw new Error('No se pudo obtener el correo de la cuenta de Google.');
    }

    // Si el correo coincide con un usuario mock, se reutiliza su identidad.
    const existing = MOCK_USERS.find(
      (candidate) => candidate.email === email,
    );
    const user: User = existing
      ? {
          ...existing,
          provider: 'GOOGLE',
          // Un usuario de Google NUNCA obtiene rol ADMIN, aunque su correo
          // coincida con un usuario mock de administrador.
          role: 'ORGANIZER',
          ...(picture ? { picture } : {}),
        }
      : {
          id: `g-${email}`,
          name: name || email,
          email,
          role: 'ORGANIZER',
          provider: 'GOOGLE',
          ...(picture ? { picture } : {}),
        };

    // MOCK TEMPORAL: el frontend no puede verificar el token. En producción,
    // enviar idToken al backend (POST /auth/google), que lo verifica con la
    // librería de Google y devuelve la sesión propia.
    this.createSession(user, idToken);
    return user;
  }

  logout(): void {
    this.session.set(null);
    this.clearStoredSession();
    this.googleAuth.signOut();
  }

  getToken(): string | null {
    return this.session()?.token ?? null;
  }

  private createSession(user: User, token: string): void {
    const nextSession: AuthSession = { user, token };
    this.session.set(nextSession);
    this.persistSession(nextSession);
  }

  /**
   * Decodifica SOLO el payload del JWT (base64url, con soporte UTF-8) para
   * leer nombre, correo y foto. No verifica firma ni caducidad: esa
   * validación corresponde al backend.
   */
  private decodeJwtPayload(idToken: string): Record<string, unknown> {
    const parts = idToken.split('.');
    if (parts.length !== 3 || !parts[1]) {
      throw new Error('El token de Google no es válido.');
    }

    let json: string;
    try {
      const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
      const padded = base64.padEnd(Math.ceil(base64.length / 4) * 4, '=');
      const binary = atob(padded);
      const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
      json = new TextDecoder().decode(bytes);
    } catch {
      throw new Error('El token de Google no es válido.');
    }

    try {
      const payload: unknown = JSON.parse(json);
      if (typeof payload !== 'object' || payload === null) {
        throw new Error('El token de Google no es válido.');
      }
      return payload as Record<string, unknown>;
    } catch {
      throw new Error('El token de Google no es válido.');
    }
  }

  // MOCK TEMPORAL: en producción preferir cookie httpOnly emitida por el
  // backend. Aquí solo se guarda lo mínimo (token y datos básicos del usuario).
  private persistSession(session: AuthSession): void {
    try {
      const stored: StoredSession = { token: session.token, user: session.user };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(stored));
    } catch {
      // Si localStorage no está disponible, la sesión solo vive en memoria.
    }
  }

  private restoreSession(): AuthSession | null {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        return null;
      }

      const stored = JSON.parse(raw) as { token?: unknown; user?: unknown };
      if (typeof stored.token !== 'string') {
        return null;
      }

      const user = this.parseStoredUser(stored.user);
      if (!user) {
        return null;
      }

      return { user, token: stored.token };
    } catch {
      return null;
    }
  }

  private parseStoredUser(value: unknown): User | null {
    if (typeof value !== 'object' || value === null) {
      return null;
    }

    const candidate = value as Record<string, unknown>;
    if (
      typeof candidate['id'] !== 'string' ||
      typeof candidate['name'] !== 'string' ||
      typeof candidate['email'] !== 'string'
    ) {
      return null;
    }

    const role: UserRole =
      candidate['role'] === 'ADMIN' ? 'ADMIN' : 'ORGANIZER';
    const provider = candidate['provider'] === 'GOOGLE' ? 'GOOGLE' : 'LOCAL';
    const picture =
      typeof candidate['picture'] === 'string'
        ? candidate['picture']
        : undefined;

    return {
      id: candidate['id'],
      name: candidate['name'],
      email: candidate['email'],
      role,
      provider,
      ...(picture ? { picture } : {}),
    };
  }

  private clearStoredSession(): void {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Sin almacenamiento disponible: no hay nada que limpiar.
    }
  }
}
