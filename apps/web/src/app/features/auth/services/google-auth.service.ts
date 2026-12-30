import { DOCUMENT } from '@angular/common';
import { Injectable, inject } from '@angular/core';
import { AUTH_CONFIG } from '../config/auth-config';

const GOOGLE_IDENTITY_SCRIPT_URL = 'https://accounts.google.com/gsi/client';

@Injectable({ providedIn: 'root' })
export class GoogleAuthService {
  private readonly document = inject(DOCUMENT);
  private scriptPromise: Promise<void> | null = null;

  /** Google solo está disponible si hay un Client ID configurado. */
  get isEnabled(): boolean {
    return AUTH_CONFIG.googleClientId.length > 0;
  }

  /**
   * Inicializa GIS y registra el callback que recibe el idToken.
   * No se usa One Tap ni prompt() automático: solo el botón.
   */
  initialize(onCredential: (idToken: string) => void): Promise<void> {
    if (!this.isEnabled) {
      return Promise.reject(
        new Error('El inicio de sesión con Google no está configurado.'),
      );
    }

    return this.loadScript().then(() => {
      const accountsId = this.document.defaultView?.google?.accounts?.id;
      if (!accountsId) {
        throw new Error('No se pudo inicializar Google.');
      }

      accountsId.initialize({
        client_id: AUTH_CONFIG.googleClientId,
        callback: (response: GoogleCredentialResponse) => {
          onCredential(response.credential);
        },
      });
    });
  }

  /** Dibuja el botón oficial de Google dentro del contenedor indicado. */
  renderButton(container: HTMLElement): Promise<void> {
    return this.loadScript().then(() => {
      const accountsId = this.document.defaultView?.google?.accounts?.id;
      if (!accountsId) {
        throw new Error('No se pudo cargar Google.');
      }

      accountsId.renderButton(container, {
        theme: 'outline',
        size: 'large',
        text: 'continue_with',
      });
    });
  }

  signOut(): void {
    this.document.defaultView?.google?.accounts?.id?.disableAutoSelect();
  }

  /**
   * Carga el script oficial de Google una sola vez, de forma dinámica,
   * y devuelve una Promise que se resuelve al terminar la carga.
   */
  private loadScript(): Promise<void> {
    if (this.scriptPromise) {
      return this.scriptPromise;
    }

    this.scriptPromise = new Promise<void>((resolve, reject) => {
      const existing = this.document.querySelector<HTMLScriptElement>(
        `script[src="${GOOGLE_IDENTITY_SCRIPT_URL}"]`,
      );
      if (existing) {
        // Si el script ya está en el documento, se asume cargado.
        resolve();
        return;
      }

      const script = this.document.createElement('script');
      script.src = GOOGLE_IDENTITY_SCRIPT_URL;
      script.async = true;
      script.defer = true;
      script.onload = () => resolve();
      script.onerror = () => {
        // Si falla la carga, se permite reintentar en el siguiente intento.
        this.scriptPromise = null;
        reject(
          new Error(
            'No se pudo cargar Google. Revisa tu conexión a internet.',
          ),
        );
      };
      this.document.head.appendChild(script);
    });

    return this.scriptPromise;
  }
}
