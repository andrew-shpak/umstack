import '@umstack/core/css/spinner'
import {
  Component,
  ChangeDetectionStrategy,
  input,
} from '@angular/core'
import type { SpinnerVariant, SemanticColor, Size } from '@umstack/core'

@Component({
  selector: 'um-spinner',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    style: 'display: contents',
  },
  template: `
    <div
      class="spinner"
      role="status"
      [attr.aria-label]="label() || 'Loading'"
      [attr.data-variant]="variant() !== 'default' ? variant() : null"
      [attr.data-color]="color() || null"
      [attr.data-size]="size() || null"
      [attr.data-disable-animation]="disableAnimation() ? '' : null"
    >
      @if (variant() === 'wave') {
        <span class="spinner-wave-bar"></span>
        <span class="spinner-wave-bar"></span>
        <span class="spinner-wave-bar"></span>
      }
      @if (variant() === 'dots') {
        <span class="spinner-dot"></span>
        <span class="spinner-dot"></span>
        <span class="spinner-dot"></span>
      }
      @if (label()) {
        <span class="spinner-label">{{ label() }}</span>
      }
    </div>
  `,
})
export class UmSpinner {
  readonly variant = input<SpinnerVariant>('default')
  readonly color = input<SemanticColor | undefined>(undefined)
  readonly size = input<Size | undefined>(undefined)
  readonly label = input<string | undefined>(undefined)
  readonly disableAnimation = input(false)
}
