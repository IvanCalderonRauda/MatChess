export type UserRole = 'ADMIN' | 'ORGANIZER';

export type AuthProvider = 'LOCAL' | 'GOOGLE';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  provider: AuthProvider;
  /** Foto de perfil (opcional). Solo se muestra si es una URL https válida. */
  picture?: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  name: string;
  email: string;
  password: string;
}

export interface AuthSession {
  user: User;
  token: string;
}
