import { progressPercent } from '@umstack/core'
import '@umstack/core/css/progress-circle'
import {
  Component,
  ChangeDetectionStrategy,
  input,
  computed,
} from '@angular/core'
import type { SemanticColor, Size } from '@umstack/core'

const RADIUS = 16
const CIRCUMFERENCE = 2 * Math.PI * RADIUS

@Component({
  selector: 'um-progress-circle',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    style: 'display: contents',
  },
  template: `
    <div
      class="progress-circle"
      [attr.data-color]="color() || null"
      [attr.data-size]="size() || null"
      [attr.data-indeterminate]="indeterminate() ? '' : null"
      [attr.data-disable-animation]="disableAnimation() ? '' : null"
    >
      <progress class="progress-native" [attr.max]="100" [attr.value]="indeterminate() ? null : pct()"
        [attr.aria-label]="label() || 'Progress'" [attr.aria-valuetext]="indeterminate() ? null : pct() + '%'"></progress>
      <svg aria-hidden="true" class="progress-circle-track" viewBox="0 0 36 36" fill="none">
        <circle
          class="progress-circle-bg"
          cx="18" cy="18" [attr.r]="radius"
          [attr.stroke-width]="strokeWidth()"
        />
        <circle
          class="progress-circle-fill"
          cx="18" cy="18" [attr.r]="radius"
          [attr.stroke-width]="strokeWidth()"
          [attr.stroke-dasharray]="circumference"
          [attr.stroke-dashoffset]="offset()"
          stroke-linecap="round"
          transform="rotate(-90 18 18)"
        />
      </svg>
      <div class="progress-circle-content">
        <ng-content />
      </div>
    </div>
  `,
})
export class UmProgressCircle {
  readonly label = input<string | undefined>(undefined)
  readonly value = input(0)
  readonly minValue = input(0)
  readonly maxValue = input(100)
  readonly strokeWidth = input(3)
  readonly color = input<SemanticColor | undefined>(undefined)
  readonly size = input<Size | undefined>(undefined)
  readonly indeterminate = input(false)
  readonly disableAnimation = input(false)

  readonly radius = RADIUS
  readonly circumference = CIRCUMFERENCE

  readonly pct = computed(() => progressPercent(this.value(), this.minValue(), this.maxValue()))

  readonly offset = computed(() => {
    if (this.indeterminate()) return 0
    const pct = this.pct()
    return CIRCUMFERENCE - (pct / 100) * CIRCUMFERENCE
  })
}
