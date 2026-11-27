import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output, signal } from '@angular/core';
import { TranslocoModule } from '@jsverse/transloco';
import type { Doctor, Patient } from '@app/data/types';
import { AvatarComponent } from '../ui/avatar.component';
import { IconComponent } from '../ui/icon-base.component';

/**
 * Non-functional teleconsultation video stage. Renders a 16:9 remote feed with
 * the patient placeholder, a picture-in-picture doctor tile and a styled control
 * bar (mic / camera / screen share / end). Buttons toggle visual state only.
 */
@Component({
  selector: 'app-video-call-mock',
  standalone: true,
  imports: [TranslocoModule, AvatarComponent, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="overflow-hidden rounded-2xl border border-themed bg-gray-950" *transloco="let t">
      <!-- Remote stage (patient) — 16:9 -->
      <div class="relative aspect-video w-full bg-gradient-to-br from-gray-800 via-gray-900 to-black">
        <!-- connection / encryption status -->
        <div class="absolute left-4 top-4 z-10 flex items-center gap-2">
          <span class="flex items-center gap-1.5 rounded-full bg-black/40 px-3 py-1 text-xs font-medium text-white backdrop-blur">
            <span class="h-1.5 w-1.5 rounded-full bg-success-500"></span>
            {{ t('room.connected') }}
          </span>
          @if (timer) {
            <span class="flex items-center gap-1.5 rounded-full bg-black/40 px-3 py-1 text-xs font-medium text-white backdrop-blur">
              <app-icon name="clock" [size]="12" /> {{ timer }}
            </span>
          }
        </div>
        <div class="absolute right-4 top-4 z-10">
          <span class="flex items-center gap-1.5 rounded-full bg-black/40 px-3 py-1 text-xs font-medium text-white backdrop-blur">
            <app-icon name="shield-lock" [size]="12" /> {{ t('room.encrypted') }}
          </span>
        </div>

        <!-- patient placeholder centered -->
        <div class="absolute inset-0 flex flex-col items-center justify-center text-center">
          <app-avatar [src]="patient?.photo" [name]="patient?.name" size="xl" />
          <p class="mt-4 text-lg font-semibold text-white">{{ patient?.name ?? t('room.guest') }}</p>
          <p class="mt-1 text-sm text-white/60">{{ t('room.patientLabel') }}</p>
        </div>

        <!-- picture-in-picture: the doctor (local) -->
        <div class="absolute bottom-4 right-4 z-10 w-32 overflow-hidden rounded-xl border border-white/15 bg-gray-800/80 shadow-theme-lg sm:w-40">
          <div class="flex aspect-video flex-col items-center justify-center">
            @if (camOff()) {
              <span class="flex flex-col items-center text-white/60">
                <app-icon name="video-off" [size]="20" />
                <span class="mt-1 text-[10px]">{{ t('room.camOff') }}</span>
              </span>
            } @else {
              <app-avatar [src]="doctor?.photo" [name]="doctor?.name" size="md" />
              <span class="mt-1.5 max-w-full truncate px-2 text-[11px] font-medium text-white">{{ t('room.you') }}</span>
            }
          </div>
          @if (micOff()) {
            <span class="absolute left-1.5 top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-error-500 text-white">
              <app-icon name="mic-off" [size]="11" />
            </span>
          }
        </div>

        @if (sharing()) {
          <div class="absolute bottom-4 left-4 z-10 flex items-center gap-1.5 rounded-full bg-brand-500 px-3 py-1 text-xs font-medium text-white">
            <app-icon name="share-screen" [size]="12" /> {{ t('room.sharing') }}
          </div>
        }
      </div>

      <!-- Control bar -->
      <div class="flex items-center justify-center gap-3 bg-gray-900 px-4 py-4">
        <button
          type="button"
          (click)="micOff.set(!micOff())"
          [attr.aria-pressed]="micOff()"
          [attr.aria-label]="t('room.controls.mic')"
          [title]="t('room.controls.mic')"
          [class]="
            'flex h-12 w-12 items-center justify-center rounded-full text-white transition ' +
            (micOff() ? 'bg-error-500 hover:bg-error-600' : 'bg-white/10 hover:bg-white/20')
          "
        >
          <app-icon [name]="micOff() ? 'mic-off' : 'mic'" [size]="20" />
        </button>
        <button
          type="button"
          (click)="camOff.set(!camOff())"
          [attr.aria-pressed]="camOff()"
          [attr.aria-label]="t('room.controls.cam')"
          [title]="t('room.controls.cam')"
          [class]="
            'flex h-12 w-12 items-center justify-center rounded-full text-white transition ' +
            (camOff() ? 'bg-error-500 hover:bg-error-600' : 'bg-white/10 hover:bg-white/20')
          "
        >
          <app-icon [name]="camOff() ? 'video-off' : 'video'" [size]="20" />
        </button>
        <button
          type="button"
          (click)="sharing.set(!sharing())"
          [attr.aria-pressed]="sharing()"
          [attr.aria-label]="t('room.controls.share')"
          [title]="t('room.controls.share')"
          [class]="
            'flex h-12 w-12 items-center justify-center rounded-full text-white transition ' +
            (sharing() ? 'bg-error-500 hover:bg-error-600' : 'bg-white/10 hover:bg-white/20')
          "
        >
          <app-icon name="share-screen" [size]="20" />
        </button>
        <button
          type="button"
          (click)="end.emit()"
          [attr.aria-label]="t('room.controls.end')"
          [title]="t('room.controls.end')"
          class="flex h-12 items-center gap-2 rounded-full bg-error-500 px-6 font-medium text-white transition hover:bg-error-600"
        >
          <app-icon name="phone-off" [size]="20" />
          <span class="hidden text-sm sm:inline">{{ t('room.controls.end') }}</span>
        </button>
      </div>
    </div>
  `,
})
export class VideoCallMockComponent {
  /** the remote party shown in the main stage (the patient, from the doctor's view) */
  @Input() patient?: Patient;
  /** the local doctor shown in the picture-in-picture tile */
  @Input() doctor?: Doctor;
  /** live timer label, e.g. "12:04" */
  @Input() timer?: string;
  /** invoked when the doctor ends the call */
  @Output() end = new EventEmitter<void>();

  readonly micOff = signal(false);
  readonly camOff = signal(false);
  readonly sharing = signal(false);
}
