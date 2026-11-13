import { mergeAriaIds } from '@umstack/core'
import '@umstack/core/css/slider'
import {
  Component,
  ChangeDetectionStrategy,
  input,
  model,
  output,
  computed,
} from '@angular/core'
import type { SemanticColor, Size } from '@umstack/core'

let nextFieldId = 0

@Component({
  selector: 'um-slider',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    style: 'display: contents',
  },
  template: `
    <div
      class="slider"
      [attr.data-color]="color()"
      [attr.data-size]="size()"
      [attr.data-disabled]="disabled() ? 'true' : null"
    >
      @if (label() || showValue()) {
        <div class="slider-label-wrapper">
          @if (label()) {
            <label [attr.for]="fieldId()" class="slider-label">{{ label() }}</label>
          }
          @if (showValue()) {
            <span class="slider-value">{{ resolvedValue() }}</span>
          }
        </div>
      }
      <input
        [id]="fieldId()"
        [attr.aria-label]="ariaLabel()"
        [attr.aria-labelledby]="ariaLabelledby()"
        [attr.aria-describedby]="mergeAriaIds(ariaDescribedby())"
        class="slider-input"
        type="range"
        [name]="name() ?? null"
        [value]="resolvedValue()"
        [min]="min()"
        [max]="max()"
        [step]="step()"
        [disabled]="disabled()"
        [style.--slider-percent]="pct() + '%'"
        (input)="onInput($event)"
      />
    </div>
  `,
})
export class UmSlider {
  readonly fieldId = input('um-slider-' + nextFieldId++)
  readonly ariaLabel = input<string | undefined>(undefined, { alias: 'aria-label' })
  readonly ariaLabelledby = input<string | undefined>(undefined, { alias: 'aria-labelledby' })
  readonly ariaDescribedby = input<string | undefined>(undefined, { alias: 'aria-describedby' })
  protected readonly mergeAriaIds = mergeAriaIds
  readonly color = input<SemanticColor>('default')
  readonly size = input<Size>('md')
  readonly min = input(0)
  readonly max = input(100)
  readonly step = input(1)
  readonly value = model(0)
  readonly label = input<string | undefined>(undefined)
  readonly showValue = input(false)
  readonly disabled = input(false)
  readonly name = input<string | undefined>(undefined)

  readonly valueChange = output<number>()

  protected readonly resolvedValue = computed(() => {
    return Math.min(this.max(), Math.max(this.min(), this.value()))
  })

  protected readonly pct = computed(() => {
    const range = Math.max(this.max() - this.min(), 1)
    return ((this.resolvedValue() - this.min()) / range) * 100
  })

  onInput(event: Event): void {
    const val = Number((event.target as HTMLInputElement).value)
    this.value.set(val)
    this.valueChange.emit(val)
  }
}
