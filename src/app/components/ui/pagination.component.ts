import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output, computed, signal } from '@angular/core';
import { TranslocoModule } from '@jsverse/transloco';

/** Standalone pagination control for server-style / manual paging. */
@Component({
  selector: 'app-pagination',
  standalone: true,
  imports: [TranslocoModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex flex-wrap items-center justify-between gap-3 text-sm text-muted" *transloco="let t">
      <span>{{ t('common.showing', { from: from(), to: to(), total: total }) }}</span>
      <div class="flex items-center gap-1">
        <button
          type="button"
          (click)="change.emit(page - 1)"
          [disabled]="page <= 1"
          class="focus-ring rounded-lg border border-themed px-3 py-1.5 disabled:opacity-40"
        >
          {{ t('common.previous') }}
        </button>
        <span class="px-2 font-medium text-body">{{ page }} / {{ pageCount }}</span>
        <button
          type="button"
          (click)="change.emit(page + 1)"
          [disabled]="page >= pageCount"
          class="focus-ring rounded-lg border border-themed px-3 py-1.5 disabled:opacity-40"
        >
          {{ t('common.next') }}
        </button>
      </div>
    </div>
  `,
})
export class PaginationComponent {
  @Input() set page(v: number) {
    this._page.set(v);
  }
  get page() {
    return this._page();
  }
  private _page = signal(1);

  @Input() pageCount = 1;
  @Input() set total(v: number) {
    this._total.set(v);
  }
  get total() {
    return this._total();
  }
  private _total = signal(0);

  @Input() set pageSize(v: number) {
    this._pageSize.set(v);
  }
  private _pageSize = signal(10);

  @Output() change = new EventEmitter<number>();

  readonly from = computed(() => (this._total() === 0 ? 0 : (this._page() - 1) * this._pageSize() + 1));
  readonly to = computed(() => Math.min(this._page() * this._pageSize(), this._total()));
}
