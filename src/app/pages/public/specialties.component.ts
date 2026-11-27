import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TranslocoModule } from '@jsverse/transloco';
import { usePageTitle } from '@app/core/page-title';
import { SPECIALTIES } from '@app/data/specialties';
import { doctorsBySpecialty } from '@app/data/query';
import { SpecialtyCardComponent } from '@app/components/telemed/specialty-card.component';

@Component({
  selector: 'app-specialties-page',
  standalone: true,
  imports: [TranslocoModule, SpecialtyCardComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8" *transloco="let t">
      <div class="mx-auto max-w-2xl text-center">
        <h1 class="text-3xl font-bold text-heading sm:text-4xl">{{ t('specialties.title') }}</h1>
        <p class="mt-3 text-muted">{{ t('specialties.subtitle') }}</p>
      </div>
      <div class="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        @for (s of specialties; track s.id) {
          <app-specialty-card [specialty]="s" [doctorCount]="countFor(s.id)" />
        }
      </div>
    </div>
  `,
})
export class SpecialtiesPageComponent {
  readonly specialties = SPECIALTIES;
  constructor() {
    usePageTitle('specialties.title');
  }
  countFor(id: string) {
    return doctorsBySpecialty(id).length;
  }
}
