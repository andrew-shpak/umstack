import { mergeAriaIds } from '@umstack/core'
import '@umstack/core/css/number-input'
import {
  Component,
  ChangeDetectionStrategy,
  input,
  model,
  output,
  viewChild,
  computed,
  ElementRef,
} from '@angular/core'
import type {
  InputVariant,
  SemanticColor,
  Size,
  Radius,
  LabelPlacement,
} from '@umstack/core'

let nextFieldId = 0

@Component({
  selector: 'um-number-input',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    style: 'display: contents',
  },
  template: `
    <div
      class="number-input-wrapper"
      [attr.data-variant]="variant()"
      [attr.data-color]="color()"
      [attr.data-size]="size()"
      [attr.data-radius]="radius() || null"
      [attr.data-label-placement]="labelPlacement()"
      [attr.data-disabled]="disabled() ? 'true' : null"
      [attr.data-required]="required() ? 'true' : null"
      [attr.data-invalid]="isInvalid() ? 'true' : null"
      [attr.data-full-width]="fullWidth() ? 'true' : null"
    >
      @if (label() && labelPlacement() !== 'inside') {
        <label [attr.for]="fieldId()" class="number-input-label">{{ label() }}</label>
      }
      <div class="number-input-field-wrapper">
        @if (label() && labelPlacement() === 'inside') {
          <label [attr.for]="fieldId()" class="number-input-label">{{ label() }}</label>
        }
        <div class="number-input-inner-wrapper">
          <ng-content select="[startContent]" />
          <input
        [id]="fieldId()"
        [attr.aria-label]="ariaLabel()"
        [attr.aria-labelledby]="ariaLabelledby()"
        [attr.aria-describedby]="mergeAriaIds(ariaDescribedby(), (errorMessage() || description()) ? fieldId() + '-helper' : undefined)"
            #inputEl
            class="number-input"
            type="text"
            inputmode="decimal"
            [name]="name() ?? null"
            [value]="value()"
            [placeholder]="placeholder()"
            [disabled]="disabled()"
            [readOnly]="readOnly()"
            [required]="required()"
            autocomplete="off"
            [attr.aria-invalid]="isInvalid() || null"
            [attr.min]="min() ?? null"
            [attr.max]="max() ?? null"
            [attr.step]="step() ?? null"
            (input)="onInput($event)"
          />
          <ng-content select="[endContent]" />
          @if (!hideStepper() && !readOnly()) {
            <div class="number-input-stepper-wrapper">
              <button
                type="button"
                class="number-input-stepper"
                aria-label="Increase value"
                [disabled]="disabled()"
                (click)="handleStep(1)"
              >
                <svg class="number-input-stepper-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.25" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <path d="M6 14l6-6 6 6" />
                </svg>
              </button>
              <button
                type="button"
                class="number-input-stepper"
                aria-label="Decrease value"
                [disabled]="disabled()"
                (click)="handleStep(-1)"
              >
                <svg class="number-input-stepper-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.25" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <path d="M6 10l6 6 6-6" />
                </svg>
              </button>
            </div>
          }
        </div>
      </div>
      @if (errorMessage() || description()) {
        <div class="input-helper" [id]="fieldId() + '-helper'">
          @if (errorMessage()) {
            <p class="input-error">{{ errorMessage() }}</p>
          } @else if (description()) {
            <p class="input-description">{{ description() }}</p>
          }
        </div>
      }
    </div>
  `,
})
export class UmNumberInput {
  readonly fieldId = input('um-number-input-' + nextFieldId++)
  readonly ariaLabel = input<string | undefined>(undefined, { alias: 'aria-label' })
  readonly ariaLabelledby = input<string | undefined>(undefined, { alias: 'aria-labelledby' })
  readonly ariaDescribedby = input<string | undefined>(undefined, { alias: 'aria-describedby' })
  protected readonly mergeAriaIds = mergeAriaIds
  readonly variant = input<InputVariant>('flat')
  readonly color = input<SemanticColor>('default')
  readonly size = input<Size>('md')
  readonly radius = input<Radius | undefined>(undefined)
  readonly labelPlacement = input<LabelPlacement>('outside')
  readonly name = input<string | undefined>(undefined)
  readonly placeholder = input<string>('')
  readonly label = input<string | undefined>(undefined)
  readonly description = input<string | undefined>(undefined)
  readonly errorMessage = input<string | undefined>(undefined)
  readonly min = input<number | undefined>(undefined)
  readonly max = input<number | undefined>(undefined)
  readonly step = input<number>(1)
  readonly disabled = input(false)
  readonly readOnly = input(false)
  readonly required = input(false)
  readonly hideStepper = input(false)
  readonly fullWidth = input(true)

  readonly value = model('')
  readonly valueChange = output<string>()

  readonly inputEl = viewChild.required<ElementRef<HTMLInputElement>>('inputEl')

  protected readonly isInvalid = computed(() => !!this.errorMessage())

  onInput(event: Event): void {
    const val = (event.target as HTMLInputElement).value
    this.value.set(val)
    this.valueChange.emit(val)
  }

  private getStepPrecision(step: number): number {
    const [, decimal = ''] = String(step).split('.')
    return decimal.length
  }

  handleStep(direction: 1 | -1): void {
    const input = this.inputEl().nativeElement
    if (input.disabled || input.readOnly) return

    const stepValue = this.step()
    const minValue = this.min()
    const maxValue = this.max()
    const currentValue = parseFloat(input.value) || minValue || 0
    const precision = this.getStepPrecision(stepValue)
    let nextValue = Number((currentValue + direction * stepValue).toFixed(precision))

    if (minValue !== undefined) nextValue = Math.max(nextValue, minValue)
    if (maxValue !== undefined) nextValue = Math.min(nextValue, maxValue)

    input.value = String(nextValue)
    input.focus()
    this.value.set(String(nextValue))
    this.valueChange.emit(String(nextValue))
  }
}
