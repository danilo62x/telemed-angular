import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output } from '@angular/core';
import { TranslocoModule } from '@jsverse/transloco';
import type { QueueEntry } from '@app/data/types';
import { patientById, doctorById } from '@app/data/mock';
import { waitMinutes } from '@app/data/query';
import { age, formatDuration } from '@app/lib/format';
import { AvatarComponent } from '../ui/avatar.component';
import { BadgeComponent } from '../ui/badge.component';
import { IconComponent } from '../ui/icon-base.component';

@Component({
  selector: 'app-queue-item',
  standalone: true,
  imports: [TranslocoModule, AvatarComponent, BadgeComponent, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex flex-col gap-3 rounded-xl border border-themed p-4 sm:flex-row sm:items-center" *transloco="let t">
      <span class="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-50 text-sm font-bold text-brand-600 dark:bg-brand-500/15 dark:text-brand-400">
        {{ position }}
      </span>

      <div class="flex min-w-0 flex-1 items-center gap-3">
        <app-avatar [src]="patient?.photo" [name]="patient?.name" size="sm" />
        <div class="min-w-0">
          <p class="truncate font-medium text-heading">{{ patient?.name ?? '—' }}</p>
          <p class="truncate text-xs text-muted">
            {{ patient ? t('patients.ageYears', { count: patientAge() }) + ' · ' : '' }}{{ entry.reason }}
          </p>
          <p class="mt-0.5 truncate text-xs text-muted">{{ doctor?.name }}</p>
        </div>
      </div>

      <div class="flex flex-wrap items-center gap-2">
        @if (entry.priority === 'priority') {
          <app-badge color="error" variant="soft" icon="alert-triangle">{{ t('queue.priority') }}</app-badge>
        }
        <span
          [class]="
            'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ' +
            (longWait()
              ? 'bg-error-50 text-error-600 dark:bg-error-500/15 dark:text-error-500'
              : 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-300')
          "
        >
          <app-icon name="clock" [size]="13" /> {{ waitLabel() }}
        </span>
        <button
          type="button"
          (click)="call.emit(entry)"
          class="flex h-9 items-center gap-1.5 rounded-lg bg-brand-500 px-3 text-sm font-medium text-white transition hover:bg-brand-600"
        >
          <app-icon name="video" [size]="15" /> {{ t('queue.call') }}
        </button>
      </div>
    </div>
  `,
})
export class QueueItemComponent {
  @Input({ required: true }) entry!: QueueEntry;
  /** position in the ordered queue (1-based) */
  @Input() position = 1;
  /** call this patient into the room */
  @Output() call = new EventEmitter<QueueEntry>();

  get patient() {
    return patientById(this.entry.patientId);
  }
  get doctor() {
    return doctorById(this.entry.doctorId);
  }
  get wait() {
    return waitMinutes(this.entry.enteredAt);
  }
  longWait() {
    return this.wait >= 15;
  }
  waitLabel() {
    return formatDuration(this.wait);
  }
  patientAge() {
    return this.patient ? age(this.patient.birthdate) : 0;
  }
}
