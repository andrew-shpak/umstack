import '@umstack/core/css/progress'
import {
  Component,
  ChangeDetectionStrategy,
  input,
  computed,
} from '@angular/core'
import type { SemanticColor, Size, Radius } from '@umstack/core'

@Component({
  selector: 'um-progress',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    style: 'display: contents',
  },
  template: `
    <div
      class="progress"
      role="progressbar"
      [attr.aria-valuenow]="indeterminate() ? null : value()"
      [attr.aria-valuemin]="minValue()"
      [attr.aria-valuemax]="maxValue()"
      [attr.aria-label]="label() || null"
      [attr.aria-valuetext]="indeterminate() ? null : displayValue()"
      [attr.data-color]="color() || null"
      [attr.data-size]="size() || null"
      [attr.data-radius]="radius() || null"
      [attr.data-striped]="striped() ? '' : null"
      [attr.data-indeterminate]="indeterminate() ? '' : null"
      [attr.data-disable-animation]="disableAnimation() ? '' : null"
    >
      @if (label() || showValueLabel()) {
        <div class="progress-label-wrapper">
          @if (label()) {
            <span class="progress-label">{{ label() }}</span>
          }
          @if (showValueLabel()) {
            <span class="progress-value">{{ displayValue() }}</span>
          }
        </div>
      }
      <div class="progress-track">
        <div
          class="progress-indicator"
          [style.--progress-value]="indeterminate() ? null : pct() + '%'"
        ></div>
      </div>
    </div>
  `,
})
export class UmProgress {
  readonly value = input(0)
  readonly minValue = input(0)
  readonly maxValue = input(100)
  readonly color = input<SemanticColor | undefined>(undefined)
  readonly size = input<Size | undefined>(undefined)
  readonly radius = input<Radius | undefined>(undefined)
  readonly striped = input(false)
  readonly indeterminate = input(false)
  readonly label = input<string | undefined>(undefined)
  readonly valueLabel = input<string | undefined>(undefined)
  readonly showValueLabel = input(false)
  readonly disableAnimation = input(false)

  readonly pct = computed(() => {
    const safeRange = this.maxValue() - this.minValue() || 1
    return Math.min(100, Math.max(0, ((this.value() - this.minValue()) / safeRange) * 100))
  })

  readonly displayValue = computed(() => {
    return this.valueLabel() || `${Math.round(this.pct())}%`
  })
}
