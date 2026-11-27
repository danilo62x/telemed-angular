import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import type { PrescriptionDrug } from '@app/data/types';
import { TeleService } from '@app/core/services/tele.service';
import { UiService } from '@app/core/services/ui.service';
import { ModalComponent } from '../ui/modal.component';
import { IconComponent } from '../ui/icon-base.component';

const emptyDrug = (): PrescriptionDrug => ({ name: '', dosage: '', duration: '' });
const inputCls = 'focus-ring w-full rounded-lg border border-themed bg-transparent px-3 py-2 text-sm text-body';

@Component({
  selector: 'app-prescription-modal',
  standalone: true,
  imports: [FormsModule, TranslocoModule, ModalComponent, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-modal
      [open]="open"
      [title]="'prescriptions.newTitle' | transloco"
      size="lg"
      [hasFooter]="true"
      (closed)="close.emit()"
    >
      <div class="space-y-4" *transloco="let t">
        <div class="space-y-3">
          @for (d of drugs(); track $index; let i = $index) {
            <div class="grid gap-2 rounded-xl border border-themed p-3 sm:grid-cols-[1.5fr_1fr_1fr_auto]">
              <input [(ngModel)]="d.name" [name]="'drug' + i" [placeholder]="t('prescriptions.fields.drug')" [class]="inputCls" />
              <input [(ngModel)]="d.dosage" [name]="'dosage' + i" [placeholder]="t('prescriptions.fields.dosage')" [class]="inputCls" />
              <input [(ngModel)]="d.duration" [name]="'duration' + i" [placeholder]="t('prescriptions.fields.duration')" [class]="inputCls" />
              <button
                type="button"
                (click)="removeRow(i)"
                [disabled]="drugs().length === 1"
                [attr.aria-label]="t('common.delete')"
                class="flex h-9 w-9 items-center justify-center self-center rounded-lg text-muted transition hover:bg-error-50 hover:text-error-500 disabled:opacity-30 dark:hover:bg-error-500/10"
              >
                <app-icon name="trash" [size]="16" />
              </button>
            </div>
          }
        </div>

        <button
          type="button"
          (click)="addRow()"
          class="flex items-center gap-1.5 text-sm font-medium text-brand-600 hover:text-brand-700"
        >
          <app-icon name="plus" [size]="16" /> {{ t('prescriptions.addDrug') }}
        </button>

        <div>
          <label class="mb-1.5 block text-sm font-medium text-heading">{{ t('prescriptions.fields.notes') }}</label>
          <textarea
            [(ngModel)]="notes"
            name="notes"
            [rows]="3"
            [placeholder]="t('prescriptions.fields.notesPlaceholder')"
            [class]="inputCls"
          ></textarea>
        </div>
      </div>

      <ng-container modalFooter>
        <button
          type="button"
          (click)="close.emit()"
          class="rounded-lg border border-themed px-4 py-2 text-sm font-medium text-body hover:bg-gray-50 dark:hover:bg-gray-800"
        >
          {{ 'common.cancel' | transloco }}
        </button>
        <button
          type="button"
          (click)="handleSubmit()"
          class="rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-white hover:bg-brand-600"
        >
          {{ 'common.save' | transloco }}
        </button>
      </ng-container>
    </app-modal>
  `,
})
export class PrescriptionModalComponent {
  private tele = inject(TeleService);
  private ui = inject(UiService);
  private transloco = inject(TranslocoService);

  @Input() open = false;
  @Input({ required: true }) patientId!: number;
  @Input({ required: true }) doctorId!: number;
  @Input() consultId: number | null = null;
  @Output() close = new EventEmitter<void>();

  readonly inputCls = inputCls;
  readonly drugs = signal<PrescriptionDrug[]>([emptyDrug()]);
  notes = '';

  addRow() {
    this.drugs.update((list) => [...list, emptyDrug()]);
  }

  removeRow(i: number) {
    this.drugs.update((list) => (list.length === 1 ? list : list.filter((_, idx) => idx !== i)));
  }

  handleSubmit() {
    const valid = this.drugs().filter((d) => d.name.trim());
    if (valid.length === 0) {
      this.ui.notifyError(this.transloco.translate('prescriptions.errors.empty'));
      return;
    }
    this.tele.addPrescription({
      patientId: this.patientId,
      doctorId: this.doctorId,
      consultId: this.consultId,
      drugs: valid,
      notes: this.notes,
    });
    this.ui.notifySuccess(this.transloco.translate('prescriptions.created'));
    this.drugs.set([emptyDrug()]);
    this.notes = '';
    this.close.emit();
  }
}
