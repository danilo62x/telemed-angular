import { ChangeDetectionStrategy, Component, Input, computed, signal } from '@angular/core';

/** Small status dot indicating doctor availability (online / offline). */
@Component({
  selector: 'app-presence-dot',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <span [class]="'relative inline-flex ' + dim() + ' ' + class">
      @if (online && pulse) {
        <span class="absolute inline-flex h-full w-full animate-ping rounded-full bg-success-400 opacity-75"></span>
      }
      <span [class]="'relative inline-flex rounded-full ' + dim() + ' ' + color()"></span>
    </span>
  `,
})
export class PresenceDotComponent {
  @Input() online = false;
  /** show a soft ping animation when online */
  @Input() pulse = false;
  @Input() set size(v: 'sm' | 'md') {
    this._size.set(v);
  }
  private _size = signal<'sm' | 'md'>('md');
  @Input() class = '';

  readonly dim = computed(() => (this._size() === 'sm' ? 'h-2 w-2' : 'h-2.5 w-2.5'));
  color() {
    return this.online ? 'bg-success-500' : 'bg-gray-400';
  }
}
