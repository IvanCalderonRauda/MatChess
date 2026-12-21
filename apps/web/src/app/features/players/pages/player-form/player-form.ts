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
  styles: `
    :host {
      display: block;
    }

    .page {
      display: grid;
      gap: 1.25rem;
      margin: 0 auto;
      max-width: 40rem;
      padding: 3rem 1.5rem;
    }

    .back-link {
      color: #047857;
      font-weight: 600;
      text-decoration: none;
    }

    .eyebrow {
      color: #059669;
      font-size: 0.75rem;
      font-weight: 700;
      letter-spacing: 0.12em;
      margin: 0 0 0.25rem;
      text-transform: uppercase;
    }

    h1 {
      color: #0f172a;
      margin: 0 0 0.25rem;
    }

    .muted {
      color: #64748b;
      margin: 0;
    }

    .card {
      background: #fff;
      border: 1px solid #e2e8f0;
      border-radius: 1rem;
      padding: 1.5rem;
    }

    .form {
      display: grid;
      gap: 1rem;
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

    .optional {
      color: #64748b;
      font-weight: 400;
    }

    input {
      border: 1px solid #cbd5e1;
      border-radius: 0.5rem;
      font: inherit;
      padding: 0.65rem 0.75rem;
    }

    .error {
      color: #b91c1c;
      font-size: 0.8rem;
    }

    .form-actions {
      display: flex;
      gap: 0.75rem;
      justify-content: flex-end;
      margin-top: 0.5rem;
    }

    .btn {
      background: #fff;
      border: 1px solid #cbd5e1;
      border-radius: 0.5rem;
      color: #334155;
      cursor: pointer;
      font: inherit;
      font-weight: 600;
      padding: 0.6rem 1rem;
    }

    .btn:hover {
      background: #f8fafc;
    }

    .btn-primary {
      background: #059669;
      border-color: #059669;
      color: #fff;
    }

    .btn-primary:hover {
      background: #047857;
    }

    :host-context(.dark) h1 {
      color: #f8fafc;
    }

    :host-context(.dark) .card {
      background: #0f131c;
      border-color: #1e293b;
    }

    :host-context(.dark) label {
      color: #cbd5e1;
    }

    :host-context(.dark) input {
      background: #0f131c;
      border-color: #334155;
      color: #e2e8f0;
    }

    :host-context(.dark) .btn:not(.btn-primary) {
      background: #0f131c;
      border-color: #334155;
      color: #e2e8f0;
    }
  `,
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
