import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { usePageTitle } from '@app/core/page-title';
import { AuthService } from '@app/core/services/auth.service';
import { UiService } from '@app/core/services/ui.service';
import { SPECIALTIES } from '@app/data/specialties';
import { PageHeaderComponent } from '@app/components/app/page-header.component';
import { TabsComponent } from '@app/components/ui/tabs.component';
import { AvatarComponent } from '@app/components/ui/avatar.component';
import { SwitchToggleComponent } from '@app/components/ui/switch-toggle.component';
import { FormFieldComponent } from '@app/components/ui/form-field.component';

interface CareState {
  autoQueue: boolean;
  maxQueue: string;
  acceptingNew: boolean;
}
interface NotifState {
  queue: boolean;
  consults: boolean;
  prescriptions: boolean;
  email: boolean;
}

@Component({
  selector: 'app-settings-page',
  standalone: true,
  imports: [
    FormsModule,
    ReactiveFormsModule,
    TranslocoModule,
    PageHeaderComponent,
    TabsComponent,
    AvatarComponent,
    SwitchToggleComponent,
    FormFieldComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-container *transloco="let t">
      <app-page-header [title]="t('settings.title')" [subtitle]="t('settings.subtitle')" />
      <div class="surface-card rounded-2xl border p-6">
        <app-tabs [tabs]="tabItems()" [value]="tab()" (onChange)="tab.set($event)">
          @switch (tab()) {
            @case (0) {
              <form class="max-w-xl space-y-4" [formGroup]="profileForm" (ngSubmit)="saveProfile()">
                <div class="flex items-center gap-4">
                  <app-avatar src="https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=160&h=160&fit=crop&q=70&auto=format" [name]="user()?.name" size="lg" status="online" />
                  <button type="button" class="rounded-lg border border-themed px-4 py-2 text-sm font-medium text-body hover:bg-gray-50 dark:hover:bg-gray-800">
                    {{ t('settings.profile.changePhoto') }}
                  </button>
                </div>
                <div class="grid gap-4 sm:grid-cols-2">
                  <app-form-field name="name" [control]="$any(profileForm.get('name'))" [label]="t('settings.profile.name')" />
                  <app-form-field name="email" type="email" [control]="$any(profileForm.get('email'))" [label]="t('settings.profile.email')" />
                </div>
                <div class="grid gap-4 sm:grid-cols-2">
                  <app-form-field name="crm" [control]="$any(profileForm.get('crm'))" [label]="t('settings.profile.crm')" />
                  <app-form-field name="specialty" control-type="select" [control]="$any(profileForm.get('specialty'))" [label]="t('settings.profile.specialty')">
                    @for (s of specialties; track s.id) {
                      <option [value]="s.id">{{ t('specialties.items.' + s.nameKey + '.name') }}</option>
                    }
                  </app-form-field>
                </div>
                <button type="submit" class="rounded-lg bg-brand-500 px-5 py-2.5 text-sm font-medium text-white hover:bg-brand-600">
                  {{ t('settings.profile.save') }}
                </button>
              </form>
            }
            @case (1) {
              <div class="max-w-xl space-y-5">
                <div class="flex items-center justify-between border-b border-themed py-4">
                  <div>
                    <p class="text-sm font-medium text-heading">{{ t('settings.care.acceptingNew') }}</p>
                    <p class="text-xs text-muted">{{ t('settings.care.acceptingNewDesc') }}</p>
                  </div>
                  <app-switch-toggle [checked]="care().acceptingNew" (changed)="setCare('acceptingNew', $event)" />
                </div>
                <div class="flex items-center justify-between border-b border-themed py-4">
                  <div>
                    <p class="text-sm font-medium text-heading">{{ t('settings.care.autoQueue') }}</p>
                    <p class="text-xs text-muted">{{ t('settings.care.autoQueueDesc') }}</p>
                  </div>
                  <app-switch-toggle [checked]="care().autoQueue" (changed)="setCare('autoQueue', $event)" />
                </div>
                <div>
                  <label class="mb-1.5 block text-sm font-medium text-heading">{{ t('settings.care.maxQueue') }}</label>
                  <input
                    type="number"
                    [min]="1"
                    [ngModel]="care().maxQueue"
                    (ngModelChange)="setMaxQueue($event)"
                    name="maxQueue"
                    class="focus-ring h-11 w-40 rounded-lg border border-themed bg-transparent px-3 text-sm text-body"
                  />
                </div>
                <button type="button" (click)="saveCare()" class="rounded-lg bg-brand-500 px-5 py-2.5 text-sm font-medium text-white hover:bg-brand-600">
                  {{ t('common.save') }}
                </button>
              </div>
            }
            @case (2) {
              <div class="max-w-xl">
                @for (k of notifKeys; track k) {
                  <div class="flex items-center justify-between border-b border-themed py-4 last:border-0">
                    <div>
                      <p class="text-sm font-medium text-heading">{{ t('settings.notifications.' + k) }}</p>
                      <p class="text-xs text-muted">{{ t('settings.notifications.' + k + 'Desc') }}</p>
                    </div>
                    <app-switch-toggle [checked]="notif()[k]" (changed)="toggleNotif(k, $event)" />
                  </div>
                }
                <button type="button" (click)="saveNotif()" class="mt-5 rounded-lg bg-brand-500 px-5 py-2.5 text-sm font-medium text-white hover:bg-brand-600">
                  {{ t('common.save') }}
                </button>
              </div>
            }
          }
        </app-tabs>
      </div>
    </ng-container>
  `,
})
export class SettingsPageComponent {
  private fb = inject(FormBuilder);
  private auth = inject(AuthService);
  private ui = inject(UiService);
  private transloco = inject(TranslocoService);
  private lang = signal(this.transloco.getActiveLang());

  readonly user = this.auth.user;
  readonly specialties = SPECIALTIES;
  readonly tab = signal(0);

  readonly care = signal<CareState>({ autoQueue: true, maxQueue: '8', acceptingNew: true });
  readonly notifKeys: (keyof NotifState)[] = ['queue', 'consults', 'prescriptions', 'email'];
  readonly notif = signal<NotifState>({ queue: true, consults: true, prescriptions: false, email: false });

  profileForm = this.fb.group({
    name: [this.auth.user()?.name ?? ''],
    email: [this.auth.user()?.email ?? ''],
    crm: [this.auth.user()?.crm ?? ''],
    specialty: [this.auth.user()?.specialty ?? 'general'],
  });

  readonly tabItems = computed(() => {
    this.lang();
    const t = (k: string) => this.transloco.translate(k);
    return [
      { label: t('settings.tabs.profile'), icon: 'user-md' },
      { label: t('settings.tabs.care'), icon: 'video' },
      { label: t('settings.tabs.notifications'), icon: 'bell' },
    ];
  });

  constructor() {
    usePageTitle('settings.title');
    this.transloco.langChanges$.subscribe((l) => this.lang.set(l));
  }

  saveProfile() {
    const v = this.profileForm.getRawValue();
    this.auth.updateProfile({
      name: v.name ?? '',
      email: v.email ?? '',
      crm: v.crm ?? '',
      specialty: v.specialty ?? 'general',
    });
    this.ui.notifySuccess(this.transloco.translate('settings.profile.saved'));
  }

  setCare(k: keyof CareState, v: boolean) {
    this.care.update((c) => ({ ...c, [k]: v }));
  }
  setMaxQueue(v: string) {
    this.care.update((c) => ({ ...c, maxQueue: v }));
  }
  saveCare() {
    this.ui.notifySuccess(this.transloco.translate('settings.care.saved'));
  }

  toggleNotif(k: keyof NotifState, v: boolean) {
    this.notif.update((n) => ({ ...n, [k]: v }));
  }
  saveNotif() {
    this.ui.notifySuccess(this.transloco.translate('settings.notifications.saved'));
  }
}
