import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoModule } from '@jsverse/transloco';
import { usePageTitle } from '@app/core/page-title';
import { SPECIALTIES } from '@app/data/specialties';
import { DOCTORS } from '@app/data/mock';
import { doctorsBySpecialty, onlineDoctors } from '@app/data/query';
import { IconComponent } from '@app/components/ui/icon-base.component';
import { AvatarComponent } from '@app/components/ui/avatar.component';
import { SpecialtyCardComponent } from '@app/components/telemed/specialty-card.component';
import { DoctorCardComponent } from '@app/components/telemed/doctor-card.component';

const STATS = [
  { value: '8', key: 'specialties' },
  { value: '50+', key: 'doctors' },
  { value: '120k+', key: 'consults' },
  { value: '4.9★', key: 'rating' },
];
// Avatar URLs — curated Unsplash people photos, deterministic by seed (person-1..3)
const TESTIMONIALS = [
  { id: 1, key: 't1', name: 'Mariana A.', photo: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=160&h=160&fit=crop&q=70&auto=format' },
  { id: 2, key: 't2', name: 'Carlos E.',  photo: 'https://images.unsplash.com/photo-1633332755192-727a05c4013d?w=160&h=160&fit=crop&q=70&auto=format' },
  { id: 3, key: 't3', name: 'Juliana C.', photo: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=160&h=160&fit=crop&q=70&auto=format' },
];

@Component({
  selector: 'app-home-page',
  standalone: true,
  imports: [RouterLink, TranslocoModule, IconComponent, AvatarComponent, SpecialtyCardComponent, DoctorCardComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-container *transloco="let t">
      <!-- Hero -->
      <section class="relative overflow-hidden">
        <div class="absolute inset-0 -z-10">
          <div class="absolute -top-40 left-1/2 h-[28rem] w-[28rem] -translate-x-1/2 rounded-full bg-brand-200/40 blur-3xl dark:bg-brand-500/10"></div>
        </div>
        <div class="mx-auto max-w-7xl px-4 pb-16 pt-16 sm:px-6 lg:px-8 lg:pt-24">
          <div class="mx-auto max-w-3xl text-center">
            <span class="inline-flex items-center gap-2 rounded-full border border-themed bg-card-bg px-3 py-1 text-xs font-medium text-brand-600 surface-card">
              <span class="h-1.5 w-1.5 rounded-full bg-brand-500"></span>
              {{ t('landing.hero.badge') }}
            </span>
            <h1 class="mt-6 text-4xl font-bold tracking-tight text-heading sm:text-5xl lg:text-6xl">{{ t('landing.hero.title') }}</h1>
            <p class="mx-auto mt-5 max-w-2xl text-lg text-muted">{{ t('landing.hero.subtitle') }}</p>
            <div class="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <a routerLink="/registro" class="flex h-12 items-center justify-center gap-2 rounded-lg bg-brand-500 px-6 text-sm font-semibold text-white shadow-theme-md transition hover:bg-brand-600">
                {{ t('landing.hero.ctaPrimary') }}
                <app-icon name="video" [size]="18" />
              </a>
              <a routerLink="/como-funciona" class="flex h-12 items-center justify-center rounded-lg border border-themed bg-card-bg px-6 text-sm font-semibold text-body transition hover:bg-gray-50 surface-card dark:hover:bg-gray-800">
                {{ t('landing.hero.ctaSecondary') }}
              </a>
            </div>
            <p class="mt-4 text-xs text-muted">{{ t('landing.hero.note') }}</p>
          </div>

          <div class="mt-16 grid grid-cols-2 gap-4 sm:grid-cols-4">
            @for (s of stats; track s.key) {
              <div class="surface-card rounded-2xl border p-5 text-center">
                <p class="text-2xl font-bold text-heading sm:text-3xl">{{ s.value }}</p>
                <p class="mt-1 text-xs text-muted">{{ t('landing.stats.' + s.key) }}</p>
              </div>
            }
          </div>
        </div>
      </section>

      <!-- Specialties -->
      <section id="specialties" class="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div class="mx-auto max-w-2xl text-center">
          <h2 class="text-3xl font-bold text-heading">{{ t('landing.specialties.title') }}</h2>
          <p class="mt-3 text-muted">{{ t('landing.specialties.subtitle') }}</p>
        </div>
        <div class="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          @for (s of featuredSpecialties; track s.id) {
            <app-specialty-card [specialty]="s" [doctorCount]="countFor(s.id)" />
          }
        </div>
        <div class="mt-8 text-center">
          <a routerLink="/especialidades" class="text-sm font-medium text-brand-600 hover:text-brand-700">{{ t('landing.specialties.viewAll') }} →</a>
        </div>
      </section>

      <!-- How it works -->
      <section class="border-y border-themed bg-card-bg surface-card">
        <div class="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div class="mx-auto max-w-2xl text-center">
            <h2 class="text-3xl font-bold text-heading">{{ t('landing.how.title') }}</h2>
            <p class="mt-3 text-muted">{{ t('landing.how.subtitle') }}</p>
          </div>
          <div class="mt-12 grid gap-8 md:grid-cols-3">
            @for (s of steps; track s; let i = $index) {
              <div class="text-center">
                <span class="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-brand-500 text-lg font-bold text-white">{{ i + 1 }}</span>
                <h3 class="mt-5 text-lg font-semibold text-heading">{{ t('landing.how.steps.' + s + '.title') }}</h3>
                <p class="mt-2 text-sm text-muted">{{ t('landing.how.steps.' + s + '.desc') }}</p>
              </div>
            }
          </div>
        </div>
      </section>

      <!-- Doctors online -->
      <section class="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div class="mx-auto max-w-2xl text-center">
          <h2 class="text-3xl font-bold text-heading">{{ t('landing.doctors.title') }}</h2>
          <p class="mt-3 text-muted">{{ t('landing.doctors.subtitle') }}</p>
        </div>
        <div class="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          @for (d of featured; track d.id) {
            <app-doctor-card [doctor]="d" [showBio]="false" [showCta]="true" />
          }
        </div>
      </section>

      <!-- Testimonials -->
      <section class="border-t border-themed bg-card-bg surface-card">
        <div class="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div class="mx-auto max-w-2xl text-center">
            <h2 class="text-3xl font-bold text-heading">{{ t('landing.testimonials.title') }}</h2>
          </div>
          <div class="mt-12 grid gap-6 md:grid-cols-3">
            @for (tm of testimonials; track tm.id) {
              <figure class="rounded-2xl border border-themed p-6">
                <div class="flex gap-0.5 text-warning-500">
                  @for (star of [0,1,2,3,4]; track star) {
                    <app-icon name="star" [size]="15" />
                  }
                </div>
                <blockquote class="mt-4 text-sm text-body">"{{ t('landing.testimonials.' + tm.key) }}"</blockquote>
                <figcaption class="mt-5 flex items-center gap-3">
                  <app-avatar [src]="tm.photo" [name]="tm.name" size="sm" />
                  <span class="text-sm font-medium text-heading">{{ tm.name }}</span>
                </figcaption>
              </figure>
            }
          </div>
        </div>
      </section>

      <!-- CTA -->
      <section class="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div class="overflow-hidden rounded-3xl bg-brand-500 px-6 py-14 text-center">
          <h2 class="text-3xl font-bold text-white">{{ t('landing.cta.title') }}</h2>
          <p class="mx-auto mt-3 max-w-xl text-brand-50">{{ t('landing.cta.subtitle') }}</p>
          <a routerLink="/registro" class="mt-8 inline-flex h-12 items-center justify-center gap-2 rounded-lg bg-white px-6 text-sm font-semibold text-brand-600 transition hover:bg-brand-50">
            <app-icon name="video" [size]="18" />
            {{ t('landing.cta.button') }}
          </a>
        </div>
      </section>
    </ng-container>
  `,
})
export class HomePageComponent {
  readonly stats = STATS;
  readonly steps = ['s1', 's2', 's3'];
  readonly testimonials = TESTIMONIALS;
  readonly featuredSpecialties = SPECIALTIES.slice(0, 6);
  readonly featured = (() => {
    const online = onlineDoctors().slice(0, 4);
    return online.length >= 4 ? online : DOCTORS.slice(0, 4);
  })();

  constructor() {
    usePageTitle();
  }

  countFor(id: string) {
    return doctorsBySpecialty(id).length;
  }
}
