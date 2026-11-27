import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoModule } from '@jsverse/transloco';
import { IconComponent } from '../ui/icon-base.component';

@Component({
  selector: 'app-public-footer',
  standalone: true,
  imports: [RouterLink, TranslocoModule, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <footer class="border-t border-themed surface-card" *transloco="let t">
      <div class="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div class="grid gap-8 lg:grid-cols-[1.4fr_1fr_1fr]">
          <div class="max-w-sm">
            <a routerLink="/" class="flex items-center gap-2.5">
              <span class="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-500 text-white">
                <app-icon name="video" [size]="18" />
              </span>
              <span class="text-lg font-bold text-heading">{{ t('brand') }}</span>
            </a>
            <p class="mt-4 text-sm text-muted">{{ t('landing.footer.tagline') }}</p>
            <ul class="mt-4 space-y-1.5 text-sm text-muted">
              <li class="flex items-center gap-2">
                <app-icon name="map-pin" [size]="15" /> {{ t('landing.contactInfo.address') }}
              </li>
              <li class="flex items-center gap-2">
                <app-icon name="phone" [size]="15" /> {{ t('landing.contactInfo.phone') }}
              </li>
              <li class="flex items-center gap-2">
                <app-icon name="clock" [size]="15" /> {{ t('landing.contactInfo.hours') }}
              </li>
            </ul>
          </div>

          <div>
            <h4 class="text-sm font-semibold text-heading">{{ t('landing.footer.navTitle') }}</h4>
            <ul class="mt-3 space-y-2 text-sm">
              <li><a routerLink="/especialidades" class="text-muted hover:text-brand-600">{{ t('nav.specialties') }}</a></li>
              <li><a routerLink="/medicos" class="text-muted hover:text-brand-600">{{ t('nav.doctors') }}</a></li>
              <li><a routerLink="/como-funciona" class="text-muted hover:text-brand-600">{{ t('nav.how') }}</a></li>
              <li><a routerLink="/sobre" class="text-muted hover:text-brand-600">{{ t('nav.about') }}</a></li>
              <li><a routerLink="/contato" class="text-muted hover:text-brand-600">{{ t('nav.contact') }}</a></li>
            </ul>
          </div>

          <div>
            <h4 class="text-sm font-semibold text-heading">{{ t('landing.footer.accessTitle') }}</h4>
            <ul class="mt-3 space-y-2 text-sm">
              <li><a routerLink="/login" class="text-muted hover:text-brand-600">{{ t('nav.login') }}</a></li>
              <li><a routerLink="/registro" class="text-muted hover:text-brand-600">{{ t('nav.bookConsult') }}</a></li>
              <li><a href="#" class="text-muted hover:text-brand-600">{{ t('landing.footer.privacy') }}</a></li>
            </ul>
          </div>
        </div>

        <div class="mt-10 flex flex-col items-center justify-between gap-4 border-t border-themed pt-6 sm:flex-row">
          <p class="text-xs text-muted">© {{ year }} {{ t('brand') }}. {{ t('landing.footer.rights') }}</p>
          <div class="flex items-center gap-3">
            @for (icon of socialIcons; track icon) {
              <a
                href="#"
                [attr.aria-label]="icon"
                class="flex h-9 w-9 items-center justify-center rounded-full border border-themed text-muted transition hover:text-brand-500"
              >
                <app-icon [name]="icon" [size]="16" />
              </a>
            }
          </div>
        </div>
      </div>
    </footer>
  `,
})
export class PublicFooterComponent {
  year = new Date().getFullYear();
  socialIcons = ['globe', 'mail', 'phone'];
}
