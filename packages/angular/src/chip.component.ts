import '@umstack/core/css/chip'
import { xIcon } from '@umstack/core'
import {
  Component,
  ChangeDetectionStrategy,
  input,
  output,
  computed,
} from '@angular/core'
import type { ChipVariant, SemanticColor, Size, Radius } from '@umstack/core'

@Component({
  selector: 'um-chip',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    style: 'display: contents',
  },
  template: `
    <span
      class="chip"
      [attr.data-variant]="variant() || null"
      [attr.data-color]="color() || null"
      [attr.data-size]="size() || null"
      [attr.data-radius]="radius() || null"
      [attr.data-disabled]="disabled() ? 'true' : null"
      [attr.data-closeable]="closeable() ? '' : null"
    >
      @if (isDot()) {
        <span class="chip-dot" aria-hidden="true"></span>
      }
      <ng-content select="[avatar]" />
      <ng-content select="[startContent]" />
      <span class="chip-content"><ng-content /></span>
      <ng-content select="[endContent]" />
      @if (closeable()) {
        <button
          type="button"
          class="chip-close"
          aria-label="Close"
          [disabled]="disabled()"
          (click)="close.emit()"
        >
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path [attr.d]="xIcon" />
          </svg>
        </button>
      }
    </span>
  `,
})
export class UmChip {
  protected readonly xIcon = xIcon

  readonly variant = input<ChipVariant | undefined>(undefined)
  readonly color = input<SemanticColor | undefined>(undefined)
  readonly size = input<Size | undefined>(undefined)
  readonly radius = input<Radius | undefined>(undefined)
  readonly disabled = input(false)
  readonly closeable = input(false)

  readonly close = output<void>()

  protected readonly isDot = computed(() => this.variant() === 'dot')
}
