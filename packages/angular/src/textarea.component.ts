import { mergeAriaIds } from '@umstack/core'
import '@umstack/core/css/textarea'
import { xIcon } from '@umstack/core'
import {
  Component,
  ChangeDetectionStrategy,
  input,
  model,
  output,
  type OutputRef,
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
  selector: 'um-textarea',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    style: 'display: contents',
  },
  template: `
    <div
      class="textarea-wrapper"
      [attr.data-variant]="variant()"
      [attr.data-color]="color()"
      [attr.data-size]="size()"
      [attr.data-radius]="radius() || null"
      [attr.data-label-placement]="labelPlacement()"
      [attr.data-disabled]="disabled() ? 'true' : null"
      [attr.data-required]="required() ? 'true' : null"
      [attr.data-invalid]="isInvalid() ? 'true' : null"
    >
      @if (label() && labelPlacement() !== 'inside') {
        <label [attr.for]="fieldId()" class="textarea-label">{{ label() }}</label>
      }
      <div class="textarea-field-wrapper">
        @if (label() && labelPlacement() === 'inside') {
          <label [attr.for]="fieldId()" class="textarea-label">{{ label() }}</label>
        }
        <div class="textarea-inner-wrapper">
          <ng-content select="[startContent]" />
          <textarea
        [id]="fieldId()"
        [attr.aria-label]="ariaLabel()"
        [attr.aria-labelledby]="ariaLabelledby()"
        [attr.aria-describedby]="mergeAriaIds(ariaDescribedby(), (errorMessage() || description()) ? fieldId() + '-helper' : undefined)"
            #textareaEl
            class="textarea"
            [name]="name() ?? null"
            [value]="value()"
            [placeholder]="placeholder()"
            [rows]="rows() ?? null"
            [disabled]="disabled()"
            [readOnly]="readOnly()"
            [required]="required()"
            [attr.minlength]="minLength() ?? null"
            [attr.maxlength]="maxLength() ?? null"
            [attr.aria-invalid]="isInvalid() || null"
            [attr.aria-required]="required() || null"
            (input)="onInput($event)"
          ></textarea>
          @if (clearable() && !disabled() && !readOnly()) {
            <button
              type="button"
              class="clear-button"
              aria-label="Clear textarea"
              [tabIndex]="-1"
              (click)="onClear()"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path [attr.d]="xIcon" />
              </svg>
            </button>
          }
          <ng-content select="[endContent]" />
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
export class UmTextarea {
  readonly fieldId = input('um-textarea-' + nextFieldId++)
  readonly ariaLabel = input<string | undefined>(undefined, { alias: 'aria-label' })
  readonly ariaLabelledby = input<string | undefined>(undefined, { alias: 'aria-labelledby' })
  readonly ariaDescribedby = input<string | undefined>(undefined, { alias: 'aria-describedby' })
  protected readonly mergeAriaIds = mergeAriaIds
  protected readonly xIcon = xIcon

  readonly variant = input<InputVariant>('flat')
  readonly color = input<SemanticColor>('default')
  readonly size = input<Size>('md')
  readonly radius = input<Radius | undefined>(undefined)
  readonly name = input<string | undefined>(undefined)
  readonly placeholder = input(' ')
  readonly label = input<string | undefined>(undefined)
  readonly labelPlacement = input<LabelPlacement>('inside')
  readonly description = input<string | undefined>(undefined)
  readonly errorMessage = input<string | undefined>(undefined)
  readonly rows = input<number | undefined>(undefined)
  readonly disabled = input(false)
  readonly readOnly = input(false)
  readonly required = input(false)
  readonly clearable = input(true)
  readonly minLength = input<number | undefined>(undefined)
  readonly maxLength = input<number | undefined>(undefined)

  readonly value = model('')
  readonly valueChange: OutputRef<string> = this.value
  readonly clear = output<void>()

  readonly textareaEl = viewChild.required<ElementRef<HTMLTextAreaElement>>('textareaEl')

  protected readonly isInvalid = computed(() => !!this.errorMessage())

  onInput(event: Event): void {
    const val = (event.target as HTMLTextAreaElement).value
    this.value.set(val)
  }

  onClear(): void {
    if (this.disabled() || this.readOnly()) return
    this.value.set('')
    this.clear.emit()
    const el = this.textareaEl().nativeElement
    el.value = ''
    el.focus()
  }
}
