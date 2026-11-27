import {
  ChangeDetectionStrategy,
  Component,
  OnDestroy,
  OnInit,
  computed,
  inject,
  input,
  signal,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink, Router } from '@angular/router';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { setLiteralTitle } from '@app/core/page-title';
import { TeleService } from '@app/core/services/tele.service';
import { AuthService } from '@app/core/services/auth.service';
import { UiService } from '@app/core/services/ui.service';
import { consultById, doctorById, patientById } from '@app/data/mock';
import { elapsedClock, age } from '@app/lib/format';
import { VideoCallMockComponent } from '@app/components/telemed/video-call-mock.component';
import { ChatPanelComponent } from '@app/components/telemed/chat-panel.component';
import { PrescriptionItemComponent } from '@app/components/telemed/prescription-item.component';
import { PrescriptionModalComponent } from '@app/components/telemed/prescription-modal.component';
import { TabsComponent } from '@app/components/ui/tabs.component';
import { AvatarComponent } from '@app/components/ui/avatar.component';
import { IconComponent } from '@app/components/ui/icon-base.component';
import { ConsultTypePillComponent } from '@app/components/telemed/status-pill.component';

@Component({
  selector: 'app-consult-page',
  standalone: true,
  imports: [
    FormsModule,
    RouterLink,
    TranslocoModule,
    VideoCallMockComponent,
    ChatPanelComponent,
    PrescriptionItemComponent,
    PrescriptionModalComponent,
    TabsComponent,
    AvatarComponent,
    IconComponent,
    ConsultTypePillComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-container *transloco="let t">
      @if (consult() && patient(); as _) {
        <!-- Header: patient + timer -->
        <div class="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div class="flex items-center gap-3">
            <a
              routerLink="/app/agenda"
              class="flex h-9 w-9 items-center justify-center rounded-lg border border-themed text-muted hover:bg-gray-50 dark:hover:bg-gray-800"
              [attr.aria-label]="t('common.back')"
            >
              <app-icon name="chevron-right" [size]="18" class="rotate-180" />
            </a>
            <app-avatar [src]="patient()!.photo" [name]="patient()!.name" size="md" />
            <div>
              <h1 class="text-lg font-bold text-heading">{{ patient()!.name }}</h1>
              <p class="text-xs text-muted">{{ t('patients.ageYears', { count: patientAge() }) }} · {{ patient()!.city }}</p>
            </div>
          </div>
          <div class="flex items-center gap-2">
            <app-consult-type-pill [type]="consult()!.type" />
            <span class="inline-flex items-center gap-1.5 rounded-lg bg-brand-50 px-3 py-1.5 font-mono text-sm font-semibold text-brand-600 dark:bg-brand-500/15 dark:text-brand-400">
              <app-icon name="clock" [size]="15" /> {{ clock() }}
            </span>
          </div>
        </div>

        <div class="grid gap-5 xl:grid-cols-[1fr_400px]">
          <!-- Video stage -->
          <div>
            <app-video-call-mock [patient]="patient()" [doctor]="doctor()" [timer]="clock()" (end)="handleEnd()" />
            <div class="mt-3 rounded-xl border border-themed p-4">
              <p class="text-xs font-medium uppercase tracking-wide text-muted">{{ t('room.reason') }}</p>
              <p class="mt-1 text-sm text-body">{{ consult()!.reason }}</p>
            </div>
          </div>

          <!-- Sidebar tabs: chat / notes / prescription -->
          <div class="surface-card rounded-2xl border p-5">
            <app-tabs [tabs]="tabItems()" [value]="tab()" (onChange)="tab.set($event)">
              @switch (tab()) {
                @case (0) {
                  <div class="h-[420px]">
                    <app-chat-panel [messages]="consultMessages()" (send)="onSend($event)" />
                  </div>
                }
                @case (1) {
                  <div>
                    <textarea
                      [ngModel]="note()"
                      (ngModelChange)="onNote($event)"
                      [rows]="14"
                      [placeholder]="t('room.notesPlaceholder')"
                      class="focus-ring w-full rounded-lg border border-themed bg-transparent p-3 text-sm text-body"
                    ></textarea>
                    <p class="mt-2 flex items-center gap-1.5 text-xs text-muted">
                      <app-icon name="check-circle" [size]="14" class="text-success-500" />
                      {{ t('room.notesSaved') }}
                    </p>
                  </div>
                }
                @case (2) {
                  <div class="space-y-3">
                    <button
                      type="button"
                      (click)="rxOpen.set(true)"
                      class="flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-brand-500 text-sm font-medium text-white transition hover:bg-brand-600"
                    >
                      <app-icon name="plus" [size]="16" /> {{ t('prescriptions.new') }}
                    </button>
                    @if (consultRx().length === 0) {
                      <p class="py-6 text-center text-sm text-muted">{{ t('room.noPrescriptions') }}</p>
                    } @else {
                      @for (p of consultRx(); track p.id) {
                        <app-prescription-item [prescription]="p" [showPatient]="false" />
                      }
                    }
                  </div>
                }
              }
            </app-tabs>
          </div>
        </div>

        <app-prescription-modal
          [open]="rxOpen()"
          [patientId]="consult()!.patientId"
          [doctorId]="auth.user()?.id ?? consult()!.doctorId"
          [consultId]="consult()!.id"
          (close)="rxOpen.set(false)"
        />
      } @else {
        <div class="flex flex-col items-center justify-center py-24 text-center">
          <h1 class="text-xl font-semibold text-heading">{{ t('room.notFound') }}</h1>
          <a routerLink="/app/agenda" class="mt-4 text-sm font-medium text-brand-600 hover:text-brand-700">← {{ t('agenda.title') }}</a>
        </div>
      }
    </ng-container>
  `,
})
export class ConsultPageComponent implements OnInit, OnDestroy {
  private tele = inject(TeleService);
  auth = inject(AuthService);
  private ui = inject(UiService);
  private router = inject(Router);
  private transloco = inject(TranslocoService);

  /** route param via component input binding */
  readonly id = input<string>();
  readonly consultId = computed(() => Number(this.id()));

  readonly tab = signal(0);
  readonly rxOpen = signal(false);
  readonly clock = signal('00:00');

  private startedAt = new Date().toISOString();
  private intervalId?: ReturnType<typeof setInterval>;

  readonly consult = computed(() => {
    const cid = this.consultId();
    return this.tele.consults().find((c) => c.id === cid) ?? consultById(cid);
  });
  readonly patient = computed(() => {
    const c = this.consult();
    return c ? patientById(c.patientId) : undefined;
  });
  readonly doctor = computed(() => {
    const c = this.consult();
    return c ? doctorById(c.doctorId) : undefined;
  });

  readonly consultMessages = computed(() =>
    this.tele
      .messages()
      .filter((m) => m.consultId === this.consultId())
      .sort((a, b) => +new Date(a.at) - +new Date(b.at))
  );
  readonly consultRx = computed(() =>
    this.tele
      .prescriptions()
      .filter((p) => p.consultId === this.consultId())
      .sort((a, b) => +new Date(b.date) - +new Date(a.date))
  );
  readonly note = computed(() => this.tele.noteDrafts()[this.consultId()] ?? '');

  readonly tabItems = computed(() => {
    const t = (k: string) => this.transloco.translate(k);
    return [
      { label: t('room.tabs.chat'), icon: 'message-circle' },
      { label: t('room.tabs.notes'), icon: 'file-text' },
      { label: t('room.tabs.prescription'), icon: 'pill' },
    ];
  });

  ngOnInit() {
    const c = this.consult();
    if (c && (c.status === 'scheduled' || c.status === 'waiting')) {
      this.tele.startConsult(c.id);
    }
    const p = this.patient();
    setLiteralTitle(
      p ? this.transloco.translate('room.title', { name: p.name }) : this.transloco.translate('room.titleGeneric')
    );
    const tick = () => this.clock.set(elapsedClock(this.startedAt));
    tick();
    this.intervalId = setInterval(tick, 1000);
  }

  ngOnDestroy() {
    if (this.intervalId) clearInterval(this.intervalId);
  }

  patientAge() {
    const p = this.patient();
    return p ? age(p.birthdate) : 0;
  }

  onSend(text: string) {
    this.tele.sendChatMessage(this.consultId(), 'doctor', text);
  }
  onNote(text: string) {
    this.tele.setNoteDraft(this.consultId(), text);
  }

  handleEnd() {
    const c = this.consult();
    if (!c) return;
    const minutes = Math.max(1, Math.round((Date.now() - new Date(this.startedAt).getTime()) / 60000));
    this.tele.endConsult(c.id, minutes);
    this.ui.notifySuccess(this.transloco.translate('room.ended'));
    this.router.navigate(['/app/agenda']);
  }
}
