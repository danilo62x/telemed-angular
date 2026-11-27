import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoModule } from '@jsverse/transloco';
import type { Doctor } from '@app/data/types';
import { getSpecialty } from '@app/data/specialties';
import { AvatarComponent } from '../ui/avatar.component';
import { IconComponent } from '../ui/icon-base.component';
import { PresenceDotComponent } from './presence-dot.component';

@Component({
  selector: 'app-doctor-card',
  standalone: true,
  imports: [RouterLink, TranslocoModule, AvatarComponent, IconComponent, PresenceDotComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="surface-card flex flex-col rounded-2xl border p-6 text-center" *transloco="let t">
      <div class="mx-auto">
        <app-avatar [src]="doctor.photo" [name]="doctor.name" size="xl" [status]="doctor.online ? 'online' : 'offline'" />
      </div>
      <h3 class="mt-4 font-semibold text-heading">{{ doctor.name }}</h3>
      <p class="mt-1 inline-flex items-center justify-center gap-1.5 text-sm font-medium" [style.color]="sp.color">
        <app-icon [name]="sp.icon" [size]="15" />
        {{ t('specialties.items.' + sp.nameKey + '.name') }}
      </p>
      <p class="mt-1 text-xs text-muted">{{ doctor.crm }}</p>

      <div class="mt-2 flex items-center justify-center gap-3 text-xs text-muted">
        <span class="inline-flex items-center gap-1">
          <app-icon name="star" [size]="13" class="text-warning-500" /> {{ doctor.rating.toFixed(1) }}
        </span>
        <span class="inline-flex items-center gap-1.5">
          <app-presence-dot [online]="doctor.online" [pulse]="doctor.online" size="sm" />
          {{ t(doctor.online ? 'doctors.online' : 'doctors.offline') }}
        </span>
      </div>

      @if (showBio) { <p class="mt-3 text-sm text-muted">{{ doctor.bio }}</p> }

      @if (showCta) {
        <a
          routerLink="/registro"
          [class]="
            'mt-4 flex h-10 items-center justify-center gap-2 rounded-lg px-4 text-sm font-medium transition ' +
            (doctor.online
              ? 'bg-brand-500 text-white hover:bg-brand-600'
              : 'border border-themed text-body hover:bg-gray-50 dark:hover:bg-gray-800')
          "
        >
          <app-icon name="video" [size]="16" />
          {{ t(doctor.online ? 'doctors.consult' : 'doctors.schedule') }}
        </a>
      }
    </div>
  `,
})
export class DoctorCardComponent {
  @Input({ required: true }) doctor!: Doctor;
  @Input() showBio = true;
  /** show a "Consultar" CTA leading to registration */
  @Input() showCta = false;

  get sp() {
    return getSpecialty(this.doctor.specialtyId);
  }
}
