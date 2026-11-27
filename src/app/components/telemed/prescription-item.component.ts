import { ChangeDetectionStrategy, Component, Input, inject } from '@angular/core';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import type { Prescription } from '@app/data/types';
import { doctorById, patientById } from '@app/data/mock';
import { formatDate } from '@app/lib/format';
import { UiService } from '@app/core/services/ui.service';
import { IconComponent } from '../ui/icon-base.component';

@Component({
  selector: 'app-prescription-item',
  standalone: true,
  imports: [TranslocoModule, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="rounded-xl border border-themed p-4" *transloco="let t">
      <div class="flex items-center justify-between">
        <div class="flex items-center gap-2">
          <span class="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-50 text-brand-500 dark:bg-brand-500/15">
            <app-icon name="pill" [size]="18" />
          </span>
          <div>
            <p class="text-sm font-medium text-heading">{{ headerName() }}</p>
            <p class="text-xs text-muted">{{ date() }}</p>
          </div>
        </div>
        <button
          type="button"
          class="flex h-9 items-center gap-1.5 rounded-lg border border-themed px-3 text-xs font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800"
        >
          <app-icon name="download" [size]="14" /> {{ t('prescriptions.print') }}
        </button>
      </div>

      <ul class="mt-3 divide-y divide-themed">
        @for (d of prescription.drugs; track $index) {
          <li class="flex items-start gap-2 py-2">
            <app-icon name="check" [size]="14" class="mt-1 text-brand-500" />
            <div>
              <p class="text-sm font-medium text-heading">{{ d.name }}</p>
              <p class="text-xs text-muted">{{ d.dosage }} · {{ d.duration }}</p>
            </div>
          </li>
        }
      </ul>

      @if (prescription.notes) {
        <p class="mt-2 rounded-lg bg-gray-50 px-3 py-2 text-xs text-muted dark:bg-gray-900/40">{{ prescription.notes }}</p>
      }

      <div class="mt-3 flex items-center justify-between rounded-lg border border-dashed border-themed px-3 py-2">
        <div class="min-w-0">
          <p class="text-[11px] uppercase tracking-wide text-muted">{{ t('prescriptions.validationCode') }}</p>
          <p class="truncate font-mono text-sm font-semibold text-heading">{{ prescription.validationCode }}</p>
        </div>
        <button
          type="button"
          (click)="copyCode()"
          [attr.aria-label]="t('prescriptions.copyCode')"
          class="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-muted transition hover:bg-gray-100 hover:text-brand-600 dark:hover:bg-gray-800"
        >
          <app-icon name="copy" [size]="15" />
        </button>
      </div>
    </div>
  `,
})
export class PrescriptionItemComponent {
  private transloco = inject(TranslocoService);
  private ui = inject(UiService);

  @Input({ required: true }) prescription!: Prescription;
  /** show the patient name in the header (hidden when already in patient context) */
  @Input() showPatient = true;

  headerName() {
    return this.showPatient
      ? patientById(this.prescription.patientId)?.name ?? '—'
      : doctorById(this.prescription.doctorId)?.name ?? '—';
  }
  date() {
    return formatDate(this.prescription.date, this.transloco.getActiveLang());
  }
  copyCode() {
    navigator.clipboard?.writeText(this.prescription.validationCode).catch(() => {});
    this.ui.notifySuccess(this.transloco.translate('prescriptions.codeCopied'));
  }
}
