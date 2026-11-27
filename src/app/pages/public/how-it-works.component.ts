import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoModule } from '@jsverse/transloco';
import { usePageTitle } from '@app/core/page-title';
import { IconComponent } from '@app/components/ui/icon-base.component';

const STEPS = [
  { key: 's1', icon: 'stethoscope' },
  { key: 's2', icon: 'calendar' },
  { key: 's3', icon: 'video' },
];
const FEATURES = [
  { key: 'f1', icon: 'monitor' },
  { key: 'f2', icon: 'shield-lock' },
  { key: 'f3', icon: 'pill' },
  { key: 'f4', icon: 'clock' },
];

@Component({
  selector: 'app-how-it-works-page',
  standalone: true,
  imports: [RouterLink, TranslocoModule, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="mx-auto max-w-5xl px-4 py-16 sm:px-6 lg:px-8" *transloco="let t">
      <div class="mx-auto max-w-3xl text-center">
        <h1 class="text-3xl font-bold text-heading sm:text-4xl">{{ t('how.title') }}</h1>
        <p class="mt-4 text-lg text-muted">{{ t('how.intro') }}</p>
      </div>

      <div class="mt-14 space-y-8">
        @for (s of steps; track s.key; let i = $index) {
          <div class="surface-card flex items-start gap-5 rounded-2xl border p-6">
            <span class="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-brand-500 text-white">
              <app-icon [name]="s.icon" [size]="22" />
            </span>
            <div>
              <p class="text-xs font-semibold uppercase tracking-wide text-brand-600">{{ t('how.step', { n: i + 1 }) }}</p>
              <h3 class="mt-1 text-lg font-semibold text-heading">{{ t('landing.how.steps.' + s.key + '.title') }}</h3>
              <p class="mt-2 text-sm text-muted">{{ t('landing.how.steps.' + s.key + '.desc') }}</p>
            </div>
          </div>
        }
      </div>

      <h2 class="mt-16 text-center text-2xl font-bold text-heading">{{ t('how.featuresTitle') }}</h2>
      <div class="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        @for (f of features; track f.key) {
          <div class="surface-card rounded-2xl border p-6 text-center">
            <span class="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-brand-50 text-brand-500 dark:bg-brand-500/15">
              <app-icon [name]="f.icon" [size]="24" />
            </span>
            <h3 class="mt-4 text-base font-semibold text-heading">{{ t('how.features.' + f.key + '.title') }}</h3>
            <p class="mt-2 text-sm text-muted">{{ t('how.features.' + f.key + '.desc') }}</p>
          </div>
        }
      </div>

      <div class="mt-16 overflow-hidden rounded-3xl bg-brand-500 px-6 py-12 text-center">
        <h2 class="text-2xl font-bold text-white">{{ t('how.ctaTitle') }}</h2>
        <a routerLink="/registro" class="mt-6 inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-white px-6 text-sm font-semibold text-brand-600 transition hover:bg-brand-50">
          <app-icon name="video" [size]="16" />
          {{ t('how.ctaButton') }}
        </a>
      </div>
    </div>
  `,
})
export class HowItWorksPageComponent {
  readonly steps = STEPS;
  readonly features = FEATURES;
  constructor() {
    usePageTitle('how.title');
  }
}
