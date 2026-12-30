/**
 * Tipos mínimos de Google Identity Services (GIS).
 * Solo se declara lo que usa la app; no se instala ningún paquete npm.
 */

interface GoogleCredentialResponse {
  credential: string;
}

interface GoogleIdConfiguration {
  client_id: string;
  callback: (response: GoogleCredentialResponse) => void;
}

interface GoogleIdButtonOptions {
  theme: 'outline';
  size: 'large';
  text: 'continue_with';
}

interface GoogleAccountsId {
  initialize(configuration: GoogleIdConfiguration): void;
  renderButton(container: HTMLElement, options: GoogleIdButtonOptions): void;
  disableAutoSelect(): void;
}

interface GoogleAccounts {
  id: GoogleAccountsId;
}

interface Window {
  google?: {
    accounts?: GoogleAccounts;
  };
}
