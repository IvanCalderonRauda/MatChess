import {
  Component,
  ElementRef,
  EventEmitter,
  OnInit,
  Output,
  ViewChild,
  inject,
  signal,
} from '@angular/core';
import { GoogleAuthService } from '../../services/google-auth.service';

@Component({
  selector: 'app-google-sign-in-button',
  standalone: true,
  templateUrl: './google-sign-in-button.html',
  styleUrl: './google-sign-in-button.css',
})
export class GoogleSignInButton implements OnInit {
  /** Emite el idToken devuelto por Google al elegir una cuenta. */
  @Output() googleToken = new EventEmitter<string>();

  @ViewChild('buttonContainer', { static: true })
  private readonly buttonContainer?: ElementRef<HTMLElement>;

  private readonly googleAuth = inject(GoogleAuthService);
  readonly errorMessage = signal<string | null>(null);

  ngOnInit(): void {
    const container = this.buttonContainer?.nativeElement;
    if (!container) {
      return;
    }

    this.googleAuth
      .initialize((idToken) => this.googleToken.emit(idToken))
      .then(() => this.googleAuth.renderButton(container))
      .catch((error: unknown) => {
        // No se incluye el idToken ni datos sensibles en el mensaje.
        this.errorMessage.set(this.describeError(error));
      });
  }

  private describeError(error: unknown): string {
    return error instanceof Error
      ? error.message
      : 'No se pudo iniciar sesión con Google.';
  }
}
