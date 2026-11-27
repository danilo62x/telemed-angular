import {
  AfterViewChecked,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  EventEmitter,
  Input,
  Output,
  ViewChild,
  inject,
  signal,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import type { ChatMessage } from '@app/data/types';
import { formatTime } from '@app/lib/format';
import { IconComponent } from '../ui/icon-base.component';

@Component({
  selector: 'app-chat-panel',
  standalone: true,
  imports: [FormsModule, TranslocoModule, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex h-full flex-col" *transloco="let t">
      <div class="flex-1 space-y-3 overflow-y-auto no-scrollbar pr-1">
        @if (messages.length === 0) {
          <p class="py-8 text-center text-sm text-muted">{{ t('chat.empty') }}</p>
        }
        @for (m of messages; track m.id) {
          <div [class]="'flex ' + (m.sender === 'doctor' ? 'justify-end' : 'justify-start')">
            <div [class]="'max-w-[80%] flex flex-col ' + (m.sender === 'doctor' ? 'items-end' : 'items-start')">
              <div
                [class]="
                  'rounded-2xl px-3.5 py-2 text-sm ' +
                  (m.sender === 'doctor'
                    ? 'rounded-br-sm bg-brand-500 text-white'
                    : 'rounded-bl-sm bg-gray-100 text-body dark:bg-gray-800')
                "
              >
                {{ m.text }}
              </div>
              <span class="mt-1 px-1 text-[11px] text-muted">{{ time(m.at) }}</span>
            </div>
          </div>
        }
        <div #end></div>
      </div>

      <form (ngSubmit)="submit()" class="mt-3 flex items-center gap-2">
        <input
          [(ngModel)]="text"
          name="chat"
          [placeholder]="t('chat.placeholder')"
          class="focus-ring h-11 flex-1 rounded-lg border border-themed bg-transparent px-3.5 text-sm text-body"
        />
        <button
          type="submit"
          [attr.aria-label]="t('chat.send')"
          class="flex h-11 w-11 items-center justify-center rounded-lg bg-brand-500 text-white transition hover:bg-brand-600 disabled:opacity-50"
          [disabled]="!text.trim()"
        >
          <app-icon name="send" [size]="18" />
        </button>
      </form>
    </div>
  `,
})
export class ChatPanelComponent implements AfterViewChecked {
  private transloco = inject(TranslocoService);

  @Input() messages: ChatMessage[] = [];
  /** send a new message as the doctor */
  @Output() send = new EventEmitter<string>();

  @ViewChild('end') endRef?: ElementRef<HTMLDivElement>;

  text = '';
  private lastCount = signal(0);

  ngAfterViewChecked() {
    if (this.messages.length !== this.lastCount()) {
      this.lastCount.set(this.messages.length);
      this.endRef?.nativeElement.scrollIntoView({ behavior: 'smooth' });
    }
  }

  submit() {
    const value = this.text.trim();
    if (!value) return;
    this.send.emit(value);
    this.text = '';
  }

  time(at: string) {
    return formatTime(at, this.transloco.getActiveLang());
  }
}
