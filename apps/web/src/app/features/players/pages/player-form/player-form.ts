import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { EMPTY, map } from 'rxjs';
import { PlayerInput } from '../../models/player.model';
import { PlayerService } from '../../services/player.service';

@Component({
  selector: 'app-player-form',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './player-form.html',
  styleUrl: './player-form.css',
})
export class PlayerForm implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly formBuilder = inject(FormBuilder);
  private readonly playerService = inject(PlayerService);

  // El id del torneo vive en la ruta padre /torneos/:id/players.
  readonly tournamentId = toSignal(
    (this.route.parent?.paramMap ?? EMPTY).pipe(
      map((params) => params.get('id') ?? ''),
    ),
    { initialValue: '' },
  );

  private readonly playerId = toSignal(
    this.route.paramMap.pipe(map((params) => params.get('playerId'))),
    { initialValue: null as string | null },
  );

  protected readonly isEdit = computed(() => this.playerId() !== null);
  protected readonly playerNotFound = signal(false);

  protected readonly form = this.formBuilder.nonNullable.group({
    name: ['', [Validators.required, Validators.minLength(3)]],
    rating: [
      1500,
      [Validators.required, Validators.min(0), Validators.max(3000)],
    ],
    club: [''],
    federation: [''],
  });

  ngOnInit(): void {
    const playerId = this.route.snapshot.paramMap.get('playerId');
    if (!playerId) {
      return;
    }

    const player = this.playerService.getById(playerId);
    if (!player) {
      this.playerNotFound.set(true);
      return;
    }

    // El mismo componente sirve para alta y edición: si hay jugador, precarga sus datos.
    this.form.patchValue({
      name: player.name,
      rating: player.rating,
      club: player.club ?? '',
      federation: player.federation ?? '',
    });
  }

  protected submit(): void {
    if (this.form.invalid) {
      // Marca todos los campos como tocados para que se muestren los errores.
      this.form.markAllAsTouched();
      return;
    }

    const values = this.form.getRawValue();
    const input: PlayerInput = {
      tournamentId: this.tournamentId(),
      name: values.name.trim(),
      rating: values.rating,
      club: values.club.trim() || undefined,
      federation: values.federation.trim() || undefined,
    };

    const playerId = this.playerId();
    if (playerId) {
      this.playerService.update(playerId, input);
    } else {
      this.playerService.create(input);
    }

    this.router.navigate(['/torneos', this.tournamentId(), 'players']);
  }

  protected cancel(): void {
    this.router.navigate(['/torneos', this.tournamentId(), 'players']);
  }
}
