import { ChangeDetectionStrategy, Component, OnDestroy, OnInit, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { usePageTitle } from '@app/core/page-title';
import { TeleService } from '@app/core/services/tele.service';
import { UiService } from '@app/core/services/ui.service';
import { queueOrdered, waitMinutes } from '@app/data/query';
import type { QueueEntry } from '@app/data/types';
import { formatDuration } from '@app/lib/format';
import { PageHeaderComponent } from '@app/components/app/page-header.component';
import { QueueItemComponent } from '@app/components/telemed/queue-item.component';
import { EmptyStateComponent } from '@app/components/ui/empty-state.component';
import { IconComponent } from '@app/components/ui/icon-base.component';

@Component({
  selector: 'app-queue-page',
  standalone: true,
  imports: [TranslocoModule, PageHeaderComponent, QueueItemComponent, EmptyStateComponent, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-container *transloco="let t">
      <app-page-header [title]="t('queue.title')" [subtitle]="t('queue.subtitle')" [hasAction]="ordered().length > 0">
        @if (ordered().length > 0) {
          <button
            type="button"
            (click)="handleCallNext()"
            class="flex h-10 items-center gap-2 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600"
          >
            <app-icon name="video" [size]="16" /> {{ t('queue.callNext') }}
          </button>
        }
      </app-page-header>

      <div class="mb-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div class="surface-card rounded-2xl border p-5">
          <p class="text-sm text-muted">{{ t('queue.stats.waiting') }}</p>
          <p class="mt-2 text-2xl font-bold text-heading">{{ ordered().length }}</p>
        </div>
        <div class="surface-card rounded-2xl border p-5">
          <p class="text-sm text-muted">{{ t('queue.stats.avgWait') }}</p>
          <p class="mt-2 text-2xl font-bold text-heading">{{ avgWaitLabel() }}</p>
        </div>
        <div class="surface-card rounded-2xl border p-5">
          <p class="text-sm text-muted">{{ t('queue.stats.priority') }}</p>
          <p class="mt-2 text-2xl font-bold text-heading">{{ priorityCount() }}</p>
        </div>
      </div>

      @if (ordered().length === 0) {
        <app-empty-state icon="check-circle" [title]="t('queue.empty')" [description]="t('queue.emptyDesc')" />
      } @else {
        <div class="space-y-3">
          @for (entry of ordered(); track entry.id; let i = $index) {
            <app-queue-item [entry]="entry" [position]="i + 1" (call)="call($event)" />
          }
        </div>
      }
    </ng-container>
  `,
})
export class QueuePageComponent implements OnInit, OnDestroy {
  private tele = inject(TeleService);
  private ui = inject(UiService);
  private router = inject(Router);
  private transloco = inject(TranslocoService);

  // Tick every 30s so the wait timers stay current.
  private tick = signal(0);
  private intervalId?: ReturnType<typeof setInterval>;

  readonly ordered = computed(() => {
    this.tick();
    return queueOrdered(this.tele.queue());
  });

  readonly avgWaitLabel = computed(() => {
    const o = this.ordered();
    const avg = o.length ? Math.round(o.reduce((s, q) => s + waitMinutes(q.enteredAt), 0) / o.length) : 0;
    return formatDuration(avg);
  });

  readonly priorityCount = computed(() => this.ordered().filter((q) => q.priority === 'priority').length);

  constructor() {
    usePageTitle('queue.title');
  }

  ngOnInit() {
    this.intervalId = setInterval(() => this.tick.update((n) => n + 1), 30000);
  }

  ngOnDestroy() {
    if (this.intervalId) clearInterval(this.intervalId);
  }

  call(entry: QueueEntry) {
    this.tele.callNext(entry.id);
    this.ui.notifySuccess(this.transloco.translate('queue.calling'));
    this.router.navigate(['/app/consulta', entry.consultId]);
  }

  handleCallNext() {
    const entry = this.tele.callNext();
    if (!entry) return;
    this.ui.notifySuccess(this.transloco.translate('queue.calling'));
    this.router.navigate(['/app/consulta', entry.consultId]);
  }
}
