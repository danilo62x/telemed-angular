import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { usePageTitle } from '@app/core/page-title';
import { TeleService } from '@app/core/services/tele.service';
import { AuthService } from '@app/core/services/auth.service';
import { patientById } from '@app/data/mock';
import { formatDate } from '@app/lib/format';
import { PageHeaderComponent } from '@app/components/app/page-header.component';
import { AvatarComponent } from '@app/components/ui/avatar.component';
import { EmptyStateComponent } from '@app/components/ui/empty-state.component';
import { IconComponent } from '@app/components/ui/icon-base.component';
import { PrescriptionItemComponent } from '@app/components/telemed/prescription-item.component';
import { PrescriptionModalComponent } from '@app/components/telemed/prescription-modal.component';

@Component({
  selector: 'app-prescriptions-page',
  standalone: true,
  imports: [
    FormsModule,
    TranslocoModule,
    PageHeaderComponent,
    AvatarComponent,
    EmptyStateComponent,
    IconComponent,
    PrescriptionItemComponent,
    PrescriptionModalComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-container *transloco="let t">
      <app-page-header [title]="t('prescriptions.title')" [subtitle]="t('prescriptions.subtitle')" [hasAction]="true">
        <button
          type="button"
          (click)="modalOpen.set(true)"
          class="flex h-10 items-center gap-2 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600"
        >
          <app-icon name="plus" [size]="16" /> {{ t('prescriptions.new') }}
        </button>
      </app-page-header>

      @if (sorted().length === 0) {
        <app-empty-state icon="pill" [title]="t('prescriptions.empty')" [description]="t('prescriptions.emptyDesc')" />
      } @else {
        <div class="grid gap-5 lg:grid-cols-[360px_1fr]">
          <div class="surface-card rounded-2xl border p-4">
            <div class="relative mb-3">
              <span class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted">
                <app-icon name="search" [size]="16" />
              </span>
              <input
                [ngModel]="query()"
                (ngModelChange)="query.set($event)"
                [placeholder]="t('prescriptions.searchPlaceholder')"
                class="focus-ring w-full rounded-lg border border-themed bg-transparent py-2 pl-9 pr-3 text-sm text-body"
              />
            </div>
            <ul class="max-h-[560px] space-y-1 overflow-y-auto no-scrollbar">
              @for (p of filtered(); track p.id) {
                <li>
                  <button
                    type="button"
                    (click)="selected.set(p.id)"
                    [class]="
                      'flex w-full items-center gap-3 rounded-xl border p-3 text-left transition ' +
                      (p.id === active() ? 'border-brand-500 bg-brand-50 dark:bg-brand-500/10' : 'border-themed hover:bg-gray-50 dark:hover:bg-gray-800')
                    "
                  >
                    <app-avatar [src]="patient(p.patientId)?.photo" [name]="patient(p.patientId)?.name" size="sm" />
                    <div class="min-w-0 flex-1">
                      <p class="truncate text-sm font-medium text-heading">{{ patient(p.patientId)?.name ?? '—' }}</p>
                      <p class="truncate text-xs text-muted">
                        {{ p.drugs.length === 1 ? p.drugs[0].name : t('prescriptions.drugCount', { count: p.drugs.length }) }}
                      </p>
                    </div>
                    <span class="text-xs text-muted">{{ dateOf(p.date) }}</span>
                  </button>
                </li>
              }
            </ul>
          </div>

          <div>
            @if (activeRx(); as rx) {
              <app-prescription-item [prescription]="rx" />
            } @else {
              <app-empty-state icon="pill" [title]="t('prescriptions.selectPrompt')" />
            }
          </div>
        </div>
      }

      <div class="mt-4 flex flex-wrap items-center gap-3 rounded-xl border border-dashed border-themed p-4">
        <label class="text-sm font-medium text-body">{{ t('prescriptions.forPatient') }}</label>
        <select
          [ngModel]="modalPatient()"
          (ngModelChange)="modalPatient.set(+$event)"
          class="h-10 rounded-lg border border-themed bg-card-bg px-3 text-sm text-body focus-ring surface-card"
        >
          @for (p of patients; track p.id) {
            <option [value]="p.id">{{ p.name }}</option>
          }
        </select>
      </div>

      <app-prescription-modal
        [open]="modalOpen()"
        [patientId]="modalPatient()"
        [doctorId]="auth.user()?.id ?? 1"
        [consultId]="null"
        (close)="modalOpen.set(false)"
      />
    </ng-container>
  `,
})
export class PrescriptionsPageComponent {
  private tele = inject(TeleService);
  auth = inject(AuthService);
  private transloco = inject(TranslocoService);
  private lang = signal(this.transloco.getActiveLang());

  readonly patients = this.tele.patients();
  readonly query = signal('');
  readonly selected = signal<number | null>(null);
  readonly modalPatient = signal<number>(this.tele.patients()[0]?.id ?? 1);
  readonly modalOpen = signal(false);

  readonly sorted = computed(() => [...this.tele.prescriptions()].sort((a, b) => +new Date(b.date) - +new Date(a.date)));

  readonly filtered = computed(() => {
    const q = this.query().trim().toLowerCase();
    const list = this.sorted();
    if (!q) return list;
    return list.filter((p) => {
      const name = patientById(p.patientId)?.name.toLowerCase() ?? '';
      return name.includes(q) || p.validationCode.toLowerCase().includes(q) || p.drugs.some((d) => d.name.toLowerCase().includes(q));
    });
  });

  readonly active = computed(() => this.selected() ?? this.filtered()[0]?.id ?? null);
  readonly activeRx = computed(() => this.filtered().find((p) => p.id === this.active()));

  constructor() {
    usePageTitle('prescriptions.title');
    this.transloco.langChanges$.subscribe((l) => this.lang.set(l));
  }

  patient(id: number) {
    return patientById(id);
  }
  dateOf(iso: string) {
    return formatDate(iso, this.lang());
  }
}
