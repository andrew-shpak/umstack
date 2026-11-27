import '@umstack/core/css/input'
import '@umstack/core/css/input'
import {
  Component,
  CUSTOM_ELEMENTS_SCHEMA,
  input,
  model,
  output,
  type OutputRef,
  viewChild,
  afterNextRender,
  ElementRef,
} from '@angular/core'
import type { InputVariant, SemanticColor, Size, Radius, LabelPlacement } from '@umstack/core'

@Component({
  selector: 'um-inp',
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `
    <um-input
      [attr.aria-label]="ariaLabel()"
      [attr.aria-labelledby]="ariaLabelledby()"
      [attr.aria-describedby]="ariaDescribedby()"
      #umInput
      [attr.variant]="variant()"
      [attr.color]="color()"
      [attr.size]="size()"
      [attr.radius]="radius()"
      [attr.label-placement]="labelPlacement()"
      [attr.type]="type()"
      [attr.name]="name()"
      [attr.value]="value()"
      [attr.placeholder]="placeholder()"
      [attr.label]="label()"
      [attr.description]="description()"
      [attr.error-message]="errorMessage()"
      [attr.disabled]="disabled() ? '' : null"
      [attr.readonly]="readonly() ? '' : null"
      [attr.required]="required() ? '' : null"
      [attr.clearable]="noClear() ? 'false' : null"
      [attr.autocomplete]="autocomplete()"
      [attr.minlength]="minLength()"
      [attr.maxlength]="maxLength()"
      [attr.min]="min()"
      [attr.max]="max()"
      [attr.step]="step()"
      [attr.pattern]="pattern()"
    >
      <ng-content />
    </um-input>
  `,
})
export class UmInput {
  readonly ariaLabel = input<string | undefined>(undefined, { alias: 'aria-label' })
  readonly ariaLabelledby = input<string | undefined>(undefined, { alias: 'aria-labelledby' })
  readonly ariaDescribedby = input<string | undefined>(undefined, { alias: 'aria-describedby' })
  variant = input<InputVariant>()
  color = input<SemanticColor>()
  size = input<Size>()
  radius = input<Radius>()
  labelPlacement = input<LabelPlacement>()
  type = input<string>()
  name = input<string>()
  value = model<string>()
  placeholder = input<string>()
  label = input<string>()
  description = input<string>()
  errorMessage = input<string>()
  disabled = input(false)
  readonly = input(false)
  required = input(false)
  noClear = input(false)
  autocomplete = input<string>()
  minLength = input<number>()
  maxLength = input<number>()
  min = input<number | string>()
  max = input<number | string>()
  step = input<number | string>()
  pattern = input<string>()

  readonly valueChange: OutputRef<string | undefined> = this.value
  clear = output<void>()

  private umInput = viewChild<ElementRef<HTMLElement>>('umInput')

  constructor() {
    afterNextRender(() => {
      const el = this.umInput()?.nativeElement
      if (!el) return

      el.addEventListener('um-value-change', (e: Event) => {
        const detail = (e as CustomEvent).detail
        this.value.set(detail.value)
      })

      el.addEventListener('um-clear', () => {
        this.value.set('')
        this.clear.emit()
      })
    })
  }
}
