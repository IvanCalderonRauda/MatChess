import { Component, computed, inject } from '@angular/core';
import { AuthService } from '../../services/auth.service';
import { isSafePictureUrl } from '../../utils/return-url.util';

@Component({
  selector: 'app-admin-home',
  standalone: true,
  templateUrl: './admin-home.html',
  styleUrl: './admin-home.css',
})
export class AdminHome {
  private readonly auth = inject(AuthService);

  readonly userName = computed(() => this.auth.currentUser()?.name ?? '');
  readonly roleLabel = computed(() =>
    this.auth.currentUser()?.role === 'ADMIN' ? 'Administrador' : 'Organizador',
  );
  readonly safePicture = computed(() => {
    const picture = this.auth.currentUser()?.picture;
    return isSafePictureUrl(picture) ? picture : null;
  });
}
