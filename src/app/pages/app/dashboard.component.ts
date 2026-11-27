import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { RouterLink, Router } from '@angular/router';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import type { ApexOptions } from 'apexcharts';
import { usePageTitle } from '@app/core/page-title';
import { AuthService } from '@app/core/services/auth.service';
import { TeleService } from '@app/core/services/tele.service';
import { UiService } from '@app/core/services/ui.service';
import { CONSULTS_SERIES, patientById } from '@app/data/mock';
import { getSpecialty } from '@app/data/specialties';
import { computeMetrics, consultsBySpecialty, upcomingConsults, queueOrdered, waitMinutes } from '@app/data/query';
import { formatCurrency, formatTime, formatDuration } from '@app/lib/format';
import { PageHeaderComponent } from '@app/components/app/page-header.component';
import { KpiCardComponent } from '@app/components/telemed/kpi-card.component';
import { ApexChartComponent } from '@app/components/ui/apex-chart.component';
import { AvatarComponent } from '@app/components/ui/avatar.component';
import { IconComponent } from '@app/components/ui/icon-base.component';
import { ConsultStatusPillComponent } from '@app/components/telemed/status-pill.component';

@Component({
  selector: 'app-dashboard-page',
  standalone: true,
  imports: [
    RouterLink,
    TranslocoModule,
    PageHeaderComponent,
    KpiCardComponent,
    ApexChartComponent,
    AvatarComponent,
    IconComponent,
    ConsultStatusPillComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-container *transloco="let t">
      <app-page-header [title]="t('dashboard.title')" [subtitle]="t('dashboard.welcome', { name: auth.user()?.name ?? '' })" />

      <div class="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <app-kpi-card [title]="t('dashboard.kpis.consultsToday')" [value]="m().consultsToday" icon="video" accent="brand" trend="up" trendValue="9%" />
        <app-kpi-card [title]="t('dashboard.kpis.inQueue')" [value]="m().inQueue" icon="list" accent="warning" />
        <app-kpi-card [title]="t('dashboard.kpis.avgDuration')" [value]="avgDurationLabel()" icon="clock" accent="info" />
        <app-kpi-card [title]="t('dashboard.kpis.revenue')" [value]="revenueLabel()" icon="dollar" accent="success" trend="up" trendValue="12%" />
      </div>

      <div class="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-3">
        <div class="surface-card rounded-2xl border p-5 xl:col-span-2">
          <h3 class="text-base font-semibold text-heading">{{ t('dashboard.consultsTitle') }}</h3>
          <div class="mt-4">
            <app-apex-chart type="area" [height]="300" [series]="areaSeries()" [options]="areaOptions()" />
          </div>
        </div>

        <div class="surface-card rounded-2xl border p-5">
          <h3 class="text-base font-semibold text-heading">{{ t('dashboard.bySpecialtyTitle') }}</h3>
          <div class="mt-4">
            <app-apex-chart type="donut" [height]="320" [series]="donutSeries()" [options]="donutOptions()" />
          </div>
        </div>
      </div>

      <div class="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-3">
        <div class="surface-card rounded-2xl border p-5 xl:col-span-2">
          <div class="flex items-center justify-between">
            <h3 class="text-base font-semibold text-heading">{{ t('dashboard.upcomingTitle') }}</h3>
            <a routerLink="/app/agenda" class="text-sm font-medium text-brand-600 hover:text-brand-700">{{ t('common.viewAll') }}</a>
          </div>
          <ul class="mt-4 divide-y divide-themed">
            @for (c of upcoming(); track c.id) {
              <li class="flex items-center gap-3 py-3">
                <span class="w-14 shrink-0 text-sm font-bold text-brand-600 dark:text-brand-400">{{ timeOf(c.datetime) }}</span>
                <app-avatar [src]="patient(c.patientId)?.photo" [name]="patient(c.patientId)?.name" size="sm" />
                <div class="min-w-0 flex-1">
                  <p class="truncate text-sm font-medium text-heading">{{ patient(c.patientId)?.name ?? '—' }}</p>
                  <p class="truncate text-xs text-muted">{{ c.reason }}</p>
                </div>
                <app-consult-status-pill [status]="c.status" />
              </li>
            }
          </ul>
        </div>

        <div class="surface-card rounded-2xl border p-5">
          <div class="flex items-center justify-between">
            <h3 class="text-base font-semibold text-heading">{{ t('dashboard.queueTitle') }}</h3>
            <a routerLink="/app/fila" class="text-sm font-medium text-brand-600 hover:text-brand-700">{{ t('common.viewAll') }}</a>
          </div>
          @if (ordered().length === 0) {
            <p class="mt-6 text-center text-sm text-muted">{{ t('queue.empty') }}</p>
          } @else {
            <ul class="mt-4 divide-y divide-themed">
              @for (q of ordered(); track q.id) {
                <li class="flex items-center gap-3 py-3">
                  <app-avatar [src]="patient(q.patientId)?.photo" [name]="patient(q.patientId)?.name" size="sm" />
                  <div class="min-w-0 flex-1">
                    <p class="truncate text-sm font-medium text-heading">{{ patient(q.patientId)?.name ?? '—' }}</p>
                    <p class="truncate text-xs text-muted">{{ q.reason }}</p>
                  </div>
                  <span class="inline-flex items-center gap-1 text-xs text-muted">
                    <app-icon name="clock" [size]="13" /> {{ waitLabel(q.enteredAt) }}
                  </span>
                </li>
              }
            </ul>
            <button
              type="button"
              (click)="handleCallNext()"
              class="mt-4 flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-brand-500 text-sm font-medium text-white transition hover:bg-brand-600"
            >
              <app-icon name="video" [size]="16" /> {{ t('queue.callNext') }}
            </button>
          }
        </div>
      </div>
    </ng-container>
  `,
})
export class DashboardPageComponent {
  auth = inject(AuthService);
  private tele = inject(TeleService);
  private ui = inject(UiService);
  private router = inject(Router);
  private transloco = inject(TranslocoService);
  private lang = signal(this.transloco.getActiveLang());

  readonly m = computed(() => computeMetrics(this.tele.consults(), this.tele.queue()));
  readonly bySpecialty = computed(() => consultsBySpecialty(this.tele.consults()));
  readonly upcoming = computed(() => upcomingConsults(this.tele.consults(), 6));
  readonly ordered = computed(() => queueOrdered(this.tele.queue()).slice(0, 5));

  readonly avgDurationLabel = computed(() => formatDuration(this.m().avgDuration));
  readonly revenueLabel = computed(() => formatCurrency(this.m().revenue, this.lang()));

  readonly areaSeries = computed(() => {
    this.lang();
    return [
      { name: this.transloco.translate('consults.types.video'), data: CONSULTS_SERIES.video },
      { name: this.transloco.translate('consults.types.return'), data: CONSULTS_SERIES.return },
    ];
  });

  readonly areaOptions = computed<ApexOptions>(() => ({
    chart: { stacked: true },
    xaxis: { categories: CONSULTS_SERIES.categories },
    fill: { type: 'gradient', gradient: { opacityFrom: 0.4, opacityTo: 0.05 } },
    legend: { show: true, position: 'top' },
    colors: ['#465fff', '#0ba5ec'],
  }));

  readonly donutSeries = computed(() => this.bySpecialty().map((s) => s.count));

  readonly donutOptions = computed<ApexOptions>(() => {
    this.lang();
    const bs = this.bySpecialty();
    return {
      labels: bs.map((s) => this.transloco.translate('specialties.items.' + getSpecialty(s.specialtyId).nameKey + '.name')),
      colors: bs.map((s) => getSpecialty(s.specialtyId).color),
      legend: { position: 'bottom' },
      dataLabels: { enabled: true },
      plotOptions: { pie: { donut: { size: '62%' } } },
    };
  });

  constructor() {
    usePageTitle('dashboard.title');
    this.transloco.langChanges$.subscribe((l) => this.lang.set(l));
  }

  patient(id: number) {
    return patientById(id);
  }
  timeOf(iso: string) {
    return formatTime(iso, this.lang());
  }
  waitLabel(enteredAt: string) {
    return formatDuration(waitMinutes(enteredAt));
  }

  handleCallNext() {
    const entry = this.tele.callNext();
    if (!entry) return;
    this.ui.notifySuccess(this.transloco.translate('queue.calling'));
    this.router.navigate(['/app/consulta', entry.consultId]);
  }
}
