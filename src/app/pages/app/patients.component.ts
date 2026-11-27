import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { usePageTitle } from '@app/core/page-title';
import { TeleService } from '@app/core/services/tele.service';
import { filterPatients, patientHistory } from '@app/data/query';
import { doctorById } from '@app/data/mock';
import { age, formatDateTime, formatDuration } from '@app/lib/format';
import type { Patient } from '@app/data/types';
import { PageHeaderComponent } from '@app/components/app/page-header.component';
import { PatientTableComponent } from '@app/components/telemed/patient-table.component';
import { DrawerComponent } from '@app/components/ui/drawer.component';
import { AvatarComponent } from '@app/components/ui/avatar.component';
import { IconComponent } from '@app/components/ui/icon-base.component';
import { EmptyStateComponent } from '@app/components/ui/empty-state.component';
import { ConsultStatusPillComponent, ConsultTypePillComponent } from '@app/components/telemed/status-pill.component';

const SELECT_CLS = 'h-10 rounded-lg border border-themed bg-card-bg px-3 text-sm text-body focus-ring surface-card';

@Component({
  selector: 'app-patients-page',
  standalone: true,
  imports: [
    FormsModule,
    TranslocoModule,
    PageHeaderComponent,
    PatientTableComponent,
    DrawerComponent,
    AvatarComponent,
    IconComponent,
    EmptyStateComponent,
    ConsultStatusPillComponent,
    ConsultTypePillComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-container *transloco="let t">
      <app-page-header [title]="t('patients.title')" [subtitle]="t('patients.subtitle')" />

      <div class="mb-4 flex flex-wrap items-center gap-3">
        <div class="relative w-full max-w-xs">
          <span class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted">
            <app-icon name="search" [size]="16" />
          </span>
          <input
            [ngModel]="query()"
            (ngModelChange)="query.set($event)"
            [placeholder]="t('patients.searchPlaceholder')"
            class="focus-ring w-full rounded-lg border border-themed bg-transparent py-2 pl-9 pr-3 text-sm text-body"
          />
        </div>
        <select [ngModel]="sex()" (ngModelChange)="sex.set($event)" [class]="selectCls">
          <option value="">{{ t('patients.filters.allSexes') }}</option>
          <option value="female">{{ t('patients.sexes.female') }}</option>
          <option value="male">{{ t('patients.sexes.male') }}</option>
        </select>
        <select [ngModel]="city()" (ngModelChange)="city.set($event)" [class]="selectCls">
          <option value="">{{ t('patients.filters.allCities') }}</option>
          @for (c of cities; track c) {
            <option [value]="c">{{ c }}</option>
          }
        </select>
      </div>

      <app-patient-table [patients]="rows()" (select)="selected.set($event)" />

      <app-drawer [open]="selected() !== null" [title]="t('patients.historyTitle')" width="max-w-lg" (closed)="selected.set(null)">
        @if (selected(); as s) {
          <div class="space-y-5">
            <div class="flex items-center gap-4">
              <app-avatar [src]="s.photo" [name]="s.name" size="lg" />
              <div>
                <h3 class="text-lg font-semibold text-heading">{{ s.name }}</h3>
                <p class="text-sm text-muted">{{ t('patients.ageYears', { count: ageOf(s.birthdate) }) }} · {{ t('patients.sexes.' + s.sex) }}</p>
                <p class="text-sm text-muted">{{ s.city }}</p>
              </div>
            </div>

            <div class="grid grid-cols-2 gap-3">
              <div class="rounded-xl border border-themed p-3">
                <p class="flex items-center gap-1.5 text-xs text-muted"><app-icon name="mail" [size]="13" /> {{ t('contact.info.email') }}</p>
                <p class="mt-1 truncate text-sm text-body">{{ s.email }}</p>
              </div>
              <div class="rounded-xl border border-themed p-3">
                <p class="flex items-center gap-1.5 text-xs text-muted"><app-icon name="phone" [size]="13" /> {{ t('contact.info.phone') }}</p>
                <p class="mt-1 text-sm text-body">{{ s.phone }}</p>
              </div>
              <div class="rounded-xl border border-themed p-3">
                <p class="flex items-center gap-1.5 text-xs text-muted"><app-icon name="video" [size]="13" /> {{ t('patients.columns.teleconsults') }}</p>
                <p class="mt-1 text-sm font-semibold text-body">{{ s.teleconsults }}</p>
              </div>
              <div class="rounded-xl border border-themed p-3">
                <p class="flex items-center gap-1.5 text-xs text-muted"><app-icon name="clock" [size]="13" /> {{ t('patients.columns.lastConsult') }}</p>
                <p class="mt-1 text-sm text-body">{{ s.lastConsult ? dateTimeOf(s.lastConsult) : '—' }}</p>
              </div>
            </div>

            <div>
              <h4 class="mb-3 text-sm font-semibold text-heading">{{ t('patients.consultHistory') }}</h4>
              @if (history().length === 0) {
                <app-empty-state icon="video" [title]="t('patients.noHistory')" />
              } @else {
                <ul class="space-y-2">
                  @for (c of history(); track c.id) {
                    <li class="rounded-xl border border-themed p-3">
                      <div class="flex items-center justify-between gap-2">
                        <p class="text-sm font-medium text-heading">{{ dateTimeOf(c.datetime) }}</p>
                        <app-consult-status-pill [status]="c.status" />
                      </div>
                      <p class="mt-1 text-xs text-muted">{{ c.reason }}</p>
                      <div class="mt-2 flex items-center gap-2">
                        <app-consult-type-pill [type]="c.type" />
                        @if (c.duration > 0) {
                          <span class="inline-flex items-center gap-1 text-xs text-muted">
                            <app-icon name="clock" [size]="12" /> {{ durationOf(c.duration) }}
                          </span>
                        }
                        <span class="ml-auto text-xs text-muted">{{ doctorName(c.doctorId) }}</span>
                      </div>
                    </li>
                  }
                </ul>
              }
            </div>
          </div>
        }
      </app-drawer>
    </ng-container>
  `,
})
export class PatientsPageComponent {
  private tele = inject(TeleService);
  private transloco = inject(TranslocoService);
  private lang = signal(this.transloco.getActiveLang());

  readonly selectCls = SELECT_CLS;
  readonly query = signal('');
  readonly sex = signal('');
  readonly city = signal('');
  readonly selected = signal<Patient | null>(null);

  readonly cities = Array.from(new Set(this.tele.patients().map((p) => p.city))).sort();

  readonly rows = computed(() =>
    filterPatients(this.tele.patients(), { query: this.query(), sex: this.sex(), city: this.city() })
  );

  readonly history = computed(() => {
    const s = this.selected();
    return s ? patientHistory(this.tele.consults(), s.id) : [];
  });

  ageOf = age;

  constructor() {
    usePageTitle('patients.title');
    this.transloco.langChanges$.subscribe((l) => this.lang.set(l));
  }

  dateTimeOf(iso: string) {
    return formatDateTime(iso, this.lang());
  }
  durationOf(min: number) {
    return formatDuration(min);
  }
  doctorName(id: number) {
    return doctorById(id)?.name;
  }
}
