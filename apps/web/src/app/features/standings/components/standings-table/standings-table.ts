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
  templateUrl: './standings-table.html',
  styleUrl: './standings-table.css',
})
export class StandingsTable {
  readonly rows = input.required<readonly StandingRow[]>();
  readonly tiebreaks = input.required<readonly TiebreakCode[]>();

  protected readonly tiebreakLabels = TIEBREAK_COLUMN_LABELS;
  protected readonly formatPoints = formatPoints;
}
