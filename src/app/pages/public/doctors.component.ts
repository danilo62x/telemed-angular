import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TranslocoModule } from '@jsverse/transloco';
import { usePageTitle } from '@app/core/page-title';
import { DOCTORS } from '@app/data/mock';
import { SPECIALTIES } from '@app/data/specialties';
import { DoctorCardComponent } from '@app/components/telemed/doctor-card.component';

@Component({
  selector: 'app-doctors-page',
  standalone: true,
  imports: [FormsModule, TranslocoModule, DoctorCardComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8" *transloco="let t">
      <div class="mx-auto max-w-2xl text-center">
        <h1 class="text-3xl font-bold text-heading sm:text-4xl">{{ t('doctors.title') }}</h1>
        <p class="mt-3 text-muted">{{ t('doctors.subtitle') }}</p>
      </div>

      <div class="mt-8 flex flex-wrap justify-center gap-2">
        <button
          type="button"
          (click)="filter.set('')"
          [class]="
            'rounded-full border px-4 py-1.5 text-sm font-medium transition ' +
            (filter() === '' ? 'border-brand-500 bg-brand-500 text-white' : 'border-themed text-body hover:bg-gray-50 dark:hover:bg-gray-800')
          "
        >
          {{ t('doctors.all') }}
        </button>
        @for (s of specialties; track s.id) {
          <button
            type="button"
            (click)="filter.set(s.id)"
            [class]="
              'rounded-full border px-4 py-1.5 text-sm font-medium transition ' +
              (filter() === s.id ? 'border-brand-500 bg-brand-500 text-white' : 'border-themed text-body hover:bg-gray-50 dark:hover:bg-gray-800')
            "
          >
            {{ t('specialties.items.' + s.nameKey + '.name') }}
          </button>
        }
      </div>

      <div class="mt-4 flex justify-center">
        <label class="flex cursor-pointer items-center gap-2 text-sm text-body">
          <input type="checkbox" [(ngModel)]="onlineOnly" class="h-4 w-4 rounded border-themed accent-brand-500" />
          {{ t('doctors.onlineOnly') }}
        </label>
      </div>

      <div class="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        @for (d of doctors(); track d.id) {
          <app-doctor-card [doctor]="d" [showCta]="true" />
        }
      </div>
    </div>
  `,
})
export class DoctorsPageComponent {
  readonly specialties = SPECIALTIES;
  readonly filter = signal('');
  private _onlineOnly = signal(false);

  get onlineOnly() {
    return this._onlineOnly();
  }
  set onlineOnly(v: boolean) {
    this._onlineOnly.set(v);
  }

  readonly doctors = computed(() => {
    let list = this.filter() ? DOCTORS.filter((d) => d.specialtyId === this.filter()) : DOCTORS;
    if (this._onlineOnly()) list = list.filter((d) => d.online);
    return list;
  });

  constructor() {
    usePageTitle('doctors.title');
  }
}
