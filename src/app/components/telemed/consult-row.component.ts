import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import type { Consult } from '@app/data/types';
import { patientById, doctorById } from '@app/data/mock';
import { formatTime, age } from '@app/lib/format';
import { AvatarComponent } from '../ui/avatar.component';
import { IconComponent } from '../ui/icon-base.component';
import { ConsultStatusPillComponent, ConsultTypePillComponent } from './status-pill.component';

@Component({
  selector: 'app-consult-row',
  standalone: true,
  imports: [
    RouterLink,
    TranslocoModule,
    AvatarComponent,
    IconComponent,
    ConsultStatusPillComponent,
    ConsultTypePillComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex flex-col gap-3 rounded-xl border border-themed p-4 sm:flex-row sm:items-center" *transloco="let t">
      <div class="flex w-20 shrink-0 flex-col items-center justify-center rounded-lg bg-brand-50 py-2 text-brand-600 dark:bg-brand-500/15 dark:text-brand-400">
        <span class="text-base font-bold">{{ time() }}</span>
      </div>

      <div class="flex min-w-0 flex-1 items-center gap-3">
        <app-avatar [src]="patient?.photo" [name]="patient?.name" size="sm" />
        <div class="min-w-0">
          <p class="truncate font-medium text-heading">{{ patient?.name ?? '—' }}</p>
          <p class="truncate text-xs text-muted">
            {{ patient ? t('patients.ageYears', { count: patientAge() }) + ' · ' : '' }}{{ consult.reason }}
          </p>
          <p class="mt-0.5 truncate text-xs text-muted">{{ doctor?.name }}</p>
        </div>
      </div>

      <div class="flex flex-wrap items-center gap-2">
        <app-consult-type-pill [type]="consult.type" />
        <app-consult-status-pill [status]="consult.status" />
        @if (enterable && enterEnabled) {
          <button
            type="button"
            (click)="enter.emit(consult)"
            [class]="
              'flex h-9 items-center gap-1.5 rounded-lg px-3 text-sm font-medium text-white transition ' +
              (live ? 'bg-success-500 hover:bg-success-600' : 'bg-brand-500 hover:bg-brand-600')
            "
          >
            <app-icon name="video" [size]="15" /> {{ t(live ? 'agenda.enter' : 'agenda.start') }}
          </button>
        }
        @if (!enterable && patient) {
          <a
            [routerLink]="['/app/consulta', consult.id]"
            class="flex h-9 items-center gap-1.5 rounded-lg border border-themed px-3 text-sm font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800"
          >
            <app-icon name="eye" [size]="15" /> {{ t('common.view') }}
          </a>
        }
      </div>
    </div>
  `,
})
export class ConsultRowComponent {
  private transloco = inject(TranslocoService);

  @Input({ required: true }) consult!: Consult;
  /** whether the enter/start button is wired up */
  @Input() enterEnabled = false;
  /** start / enter the teleconsult room */
  @Output() enter = new EventEmitter<Consult>();

  get patient() {
    return patientById(this.consult.patientId);
  }
  get doctor() {
    return doctorById(this.consult.doctorId);
  }
  get enterable() {
    return (
      this.consult.status === 'scheduled' ||
      this.consult.status === 'in_progress' ||
      this.consult.status === 'waiting'
    );
  }
  get live() {
    return this.consult.status === 'in_progress';
  }
  time() {
    return formatTime(this.consult.datetime, this.transloco.getActiveLang());
  }
  patientAge() {
    return this.patient ? age(this.patient.birthdate) : 0;
  }
}
