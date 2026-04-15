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
      role="progressbar"
      [attr.aria-valuenow]="indeterminate() ? null : value()"
      [attr.aria-valuemin]="minValue()"
      [attr.aria-valuemax]="maxValue()"
      [attr.data-color]="color() || null"
      [attr.data-size]="size() || null"
      [attr.data-indeterminate]="indeterminate() ? '' : null"
      [attr.data-disable-animation]="disableAnimation() ? '' : null"
    >
      <svg class="progress-circle-track" viewBox="0 0 36 36" fill="none">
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

  readonly offset = computed(() => {
    if (this.indeterminate()) return 0
    const pct = ((this.value() - this.minValue()) / (this.maxValue() - this.minValue())) * 100
    return CIRCUMFERENCE - (pct / 100) * CIRCUMFERENCE
  })
}
