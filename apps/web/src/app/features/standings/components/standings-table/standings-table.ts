import { Component, input } from '@angular/core';
import { TiebreakCode } from '@matchess-app/contracts';
import {
  StandingRow,
  TIEBREAK_COLUMN_LABELS,
} from '../../models/standings.model';
import { formatPoints } from '../../standings.util';

@Component({
  selector: 'app-standings-table',
  standalone: true,
  template: `
    <div class="table-scroll">
      <table>
        <caption class="sr-only">Clasificación del torneo</caption>
        <thead>
          <tr>
            <th scope="col">Pos.</th>
            <th scope="col">Jugador</th>
            <th scope="col">ELO</th>
            <th scope="col">Club</th>
            <th scope="col">Pts.</th>
            @for (tiebreak of tiebreaks(); track tiebreak) {
              <th scope="col">{{ tiebreakLabels[tiebreak] }}</th>
            }
          </tr>
        </thead>
        <tbody>
          @for (row of rows(); track row.rank) {
            <tr [class.podium]="row.rank <= 3">
              <td class="rank">
                @if (row.rank <= 3) {
                  <span class="sr-only">Podio</span>
                  <span class="medal" aria-hidden="true">★</span>
                }
                {{ row.rank }}
              </td>
              <td class="player">{{ row.playerName }}</td>
              <td class="rating">{{ row.rating }}</td>
              <td class="club">{{ row.club ?? '—' }}</td>
              <td class="points">{{ formatPoints(row.points) }}</td>
              @for (tiebreak of tiebreaks(); track tiebreak) {
                <td class="tiebreak">{{ row.tiebreakValues[tiebreak] ?? '—' }}</td>
              }
            </tr>
          }
        </tbody>
      </table>
    </div>
  `,
  styles: `
    :host {
      display: block;
    }

    .table-scroll {
      overflow-x: auto;
    }

    table {
      border-collapse: collapse;
      min-width: 40rem;
      width: 100%;
    }

    th,
    td {
      border-bottom: 1px solid #e2e8f0;
      padding: 0.625rem 0.75rem;
      text-align: left;
      white-space: nowrap;
    }

    th {
      color: #64748b;
      font-size: 0.75rem;
      font-weight: 700;
      letter-spacing: 0.05em;
      text-transform: uppercase;
    }

    td {
      color: #334155;
      font-size: 0.9rem;
    }

    .rank,
    .rating,
    .points,
    .tiebreak {
      text-align: right;
    }

    .rank {
      font-weight: 700;
    }

    .player {
      font-weight: 600;
    }

    .club {
      color: #64748b;
    }

    tr.podium {
      background: #fefce8;
    }

    tr.podium td:first-child {
      border-left: 3px solid #eab308;
    }

    .medal {
      color: #eab308;
      margin-right: 0.25rem;
    }

    :host-context(.dark) th {
      color: #94a3b8;
    }

    :host-context(.dark) td {
      color: #cbd5e1;
    }

    :host-context(.dark) th,
    :host-context(.dark) td {
      border-color: #1e293b;
    }

    :host-context(.dark) tr.podium {
      background: #1a1f2e;
    }

    :host-context(.dark) tr.podium td:first-child {
      border-left-color: #eab308;
    }

    :host-context(.dark) .club {
      color: #94a3b8;
    }
  `,
})
export class StandingsTable {
  readonly rows = input.required<readonly StandingRow[]>();
  readonly tiebreaks = input.required<readonly TiebreakCode[]>();

  protected readonly tiebreakLabels = TIEBREAK_COLUMN_LABELS;
  protected readonly formatPoints = formatPoints;
}
