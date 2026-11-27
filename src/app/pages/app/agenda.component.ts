import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { usePageTitle } from '@app/core/page-title';
import { TeleService } from '@app/core/services/tele.service';
import { UiService } from '@app/core/services/ui.service';
import { todayConsults, isThisWeek, filterConsults } from '@app/data/query';
import { patientById } from '@app/data/mock';
import type { Consult, ConsultStatus } from '@app/data/types';
import { PageHeaderComponent } from '@app/components/app/page-header.component';
import { ConsultRowComponent } from '@app/components/telemed/consult-row.component';
import { EmptyStateComponent } from '@app/components/ui/empty-state.component';
import { IconComponent } from '@app/components/ui/icon-base.component';

const STATUSES: ConsultStatus[] = ['scheduled', 'waiting', 'in_progress', 'completed', 'cancelled'];
const SELECT_CLS = 'h-10 rounded-lg border border-themed bg-card-bg px-3 text-sm text-body focus-ring surface-card';

@Component({
  selector: 'app-agenda-page',
  standalone: true,
  imports: [FormsModule, TranslocoModule, PageHeaderComponent, ConsultRowComponent, EmptyStateComponent, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-container *transloco="let t">
      <app-page-header [title]="t('agenda.title')" [subtitle]="t('agenda.subtitle')" />

      <div class="mb-4 flex flex-wrap items-center gap-3">
        <div class="inline-flex rounded-lg border border-themed p-1">
          @for (v of viewOptions; track v) {
            <button
              type="button"
              (click)="view.set(v)"
              [class]="
                'rounded-md px-4 py-1.5 text-sm font-medium transition ' +
                (view() === v ? 'bg-brand-500 text-white' : 'text-body hover:bg-gray-50 dark:hover:bg-gray-800')
              "
            >
              {{ t('agenda.views.' + v) }}
            </button>
          }
        </div>

        <div class="relative ml-auto w-full max-w-xs">
          <span class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted">
            <app-icon name="search" [size]="16" />
          </span>
          <input
            [ngModel]="query()"
            (ngModelChange)="query.set($event)"
            [placeholder]="t('agenda.searchPlaceholder')"
            class="focus-ring w-full rounded-lg border border-themed bg-transparent py-2 pl-9 pr-3 text-sm text-body"
          />
        </div>
        <select [ngModel]="tele.consultFilters().status" (ngModelChange)="tele.setConsultFilters({ status: $event })" [class]="selectCls">
          <option value="">{{ t('agenda.filters.allStatuses') }}</option>
          @for (s of statuses; track s) {
            <option [value]="s">{{ t('consults.statuses.' + s) }}</option>
          }
        </select>
        <select [ngModel]="tele.consultFilters().type" (ngModelChange)="tele.setConsultFilters({ type: $event })" [class]="selectCls">
          <option value="">{{ t('agenda.filters.allTypes') }}</option>
          <option value="video">{{ t('consults.types.video') }}</option>
          <option value="return">{{ t('consults.types.return') }}</option>
        </select>
      </div>

      @if (rows().length === 0) {
        <app-empty-state icon="calendar" [title]="t('agenda.empty')" [description]="t('agenda.emptyDesc')" />
      } @else {
        <div class="space-y-3">
          @for (c of rows(); track c.id) {
            <app-consult-row [consult]="c" [enterEnabled]="true" (enter)="handleEnter($event)" />
          }
        </div>
      }
    </ng-container>
  `,
})
export class AgendaPageComponent {
  tele = inject(TeleService);
  private ui = inject(UiService);
  private router = inject(Router);
  private transloco = inject(TranslocoService);

  readonly statuses = STATUSES;
  readonly selectCls = SELECT_CLS;
  readonly viewOptions = ['today', 'week'] as const;
  readonly view = signal<'today' | 'week'>('today');
  readonly query = signal('');

  readonly base = computed(() => {
    const consults = this.tele.consults();
    const list = this.view() === 'today' ? todayConsults(consults) : consults.filter((c) => isThisWeek(c.datetime));
    return [...list].sort((a, b) => +new Date(a.datetime) - +new Date(b.datetime));
  });

  readonly rows = computed(() => {
    const f = this.tele.consultFilters();
    return filterConsults(
      this.base(),
      { query: this.query(), status: f.status, type: f.type },
      (id) => patientById(id)?.name ?? ''
    );
  });

  constructor() {
    usePageTitle('agenda.title');
  }

  handleEnter(c: Consult) {
    if (c.status === 'scheduled' || c.status === 'waiting') {
      this.tele.startConsult(c.id);
      this.ui.notifySuccess(this.transloco.translate('agenda.started'));
    }
    this.router.navigate(['/app/consulta', c.id]);
  }
}
