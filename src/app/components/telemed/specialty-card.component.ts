import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { TranslocoModule } from '@jsverse/transloco';
import type { Specialty } from '@app/data/types';
import { IconComponent } from '../ui/icon-base.component';

@Component({
  selector: 'app-specialty-card',
  standalone: true,
  imports: [TranslocoModule, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="surface-card rounded-2xl border p-6 transition hover:shadow-theme-md" *transloco="let t">
      <span
        class="flex h-12 w-12 items-center justify-center rounded-xl"
        [style.backgroundColor]="specialty.color + '1f'"
        [style.color]="specialty.color"
      >
        <app-icon [name]="specialty.icon" [size]="24" />
      </span>
      <h3 class="mt-5 text-lg font-semibold text-heading">
        {{ t('specialties.items.' + specialty.nameKey + '.name') }}
      </h3>
      <p class="mt-2 text-sm text-muted">{{ t('specialties.items.' + specialty.nameKey + '.desc') }}</p>
      @if (doctorCount != null) {
        <p class="mt-3 text-xs font-medium text-brand-600 dark:text-brand-400">
          {{ t('specialties.doctorCount', { count: doctorCount }) }}
        </p>
      }
    </div>
  `,
})
export class SpecialtyCardComponent {
  @Input({ required: true }) specialty!: Specialty;
  /** number of doctors in this specialty */
  @Input() doctorCount?: number;
}
