import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { TranslocoModule } from '@jsverse/transloco';
import type { ConsultStatus, ConsultType } from '@app/data/types';
import { BadgeComponent } from '../ui/badge.component';

type Color = 'brand' | 'success' | 'warning' | 'error' | 'gray';

const STATUS_COLOR: Record<ConsultStatus, Color> = {
  scheduled: 'brand',
  waiting: 'warning',
  in_progress: 'success',
  completed: 'gray',
  cancelled: 'error',
};

@Component({
  selector: 'app-consult-status-pill',
  standalone: true,
  imports: [TranslocoModule, BadgeComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-badge [color]="color" [dot]="true">{{ 'consults.statuses.' + status | transloco }}</app-badge>
  `,
})
export class ConsultStatusPillComponent {
  @Input({ required: true }) status!: ConsultStatus;
  get color(): Color {
    return STATUS_COLOR[this.status];
  }
}

@Component({
  selector: 'app-consult-type-pill',
  standalone: true,
  imports: [TranslocoModule, BadgeComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-badge [color]="type === 'video' ? 'brand' : 'gray'" [icon]="type === 'video' ? 'video' : 'refresh-cw'">
      {{ 'consults.types.' + type | transloco }}
    </app-badge>
  `,
})
export class ConsultTypePillComponent {
  @Input({ required: true }) type!: ConsultType;
}
