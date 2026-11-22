import '@umstack/core/css/select'
import { Component, input, model, output, signal, computed, viewChild, afterNextRender, afterRenderEffect, DestroyRef, inject, ElementRef, ChangeDetectionStrategy } from '@angular/core'
import { mergeAriaIds, NativeSelectController } from '@umstack/core'
import type { InputVariant, SemanticColor, Size, Radius, LabelPlacement, SelectOption } from '@umstack/core'

let selectCounter = 0

@Component({
  selector: 'um-select',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  styles: [`:host { display: contents; }`],
  template: `
    <div class="select-wrapper" [attr.data-variant]="variant()" [attr.data-color]="color()"
      [attr.data-size]="size()" [attr.data-radius]="radius()" [attr.data-label-placement]="labelPlacement()"
      [attr.data-disabled]="disabled() ? 'true' : null" [attr.data-required]="required() ? 'true' : null"
      [attr.data-invalid]="errorMessage() ? 'true' : null" [attr.data-has-value]="resolvedValue() ? 'true' : null">
      @if (label() && labelPlacement() !== 'inside') { <label [for]="id" class="select-label">{{ label() }}</label> }
      <div class="select-main-wrapper"><div class="select-field-wrapper">
        @if (label() && labelPlacement() === 'inside') { <label [for]="id" class="select-label">{{ label() }}</label> }
        <div class="select-control-row">
          <select #field [id]="id" class="select-native" [attr.name]="name()" [value]="resolvedValue()"
            [disabled]="disabled()" [required]="required()"
            [attr.aria-label]="ariaLabel() ?? (label() ? null : placeholder())" [attr.aria-labelledby]="ariaLabelledby()"
            [attr.aria-invalid]="errorMessage() ? true : null"
            [attr.aria-describedby]="mergeAriaIds(errorMessage() || description() ? id + '-helper' : undefined, ariaDescribedby())">
            <option value="">{{ placeholder() || '' }}</option>
            @if (missingOption()) { <option [value]="resolvedValue()" hidden></option> }
            @for (option of nativeOptions(); track option.value) {
              <option [value]="option.value" [disabled]="!!option.disabled">{{ option.label }}</option>
            }
          </select>
          @if (clearable() && !disabled()) { <button type="button" class="select-clear-btn" aria-label="Clear selection" (click)="controller.clear()">×</button> }
        </div>
      </div>
      @if (errorMessage() || description()) { <div class="select-helper" [id]="id + '-helper'">
        <span [class]="errorMessage() ? 'select-error' : 'select-description'">{{ errorMessage() || description() }}</span>
      </div> }</div>
    </div>
  `,
})
export class UmSelect {
  variant = input<InputVariant>()
  color = input<SemanticColor>()
  size = input<Size>()
  radius = input<Radius>()
  labelPlacement = input<LabelPlacement>('outside')
  name = input<string>()
  label = input<string>()
  placeholder = input<string>()
  description = input<string>()
  errorMessage = input<string>()
  value = model<string | undefined>()
  defaultValue = input<string>()
  options = input<SelectOption[]>([])
  disabled = input(false)
  required = input(false)
  clearable = input(false)
  readonly ariaLabel = input<string>(undefined, { alias: 'aria-label' })
  readonly ariaLabelledby = input<string>(undefined, { alias: 'aria-labelledby' })
  readonly ariaDescribedby = input<string>(undefined, { alias: 'aria-describedby' })

  selectionChange = output<{ value: string; label: string }>()


  readonly id = `um-select-${selectCounter++}`
  protected readonly mergeAriaIds = mergeAriaIds
  private readonly field = viewChild<ElementRef<HTMLSelectElement>>('field')
  private readonly revision = signal(0)
  readonly controller = new NativeSelectController({
    getDefaultValue: () => this.defaultValue(),
    getValue: () => this.value(),
    getOptions: () => this.options(),
    isDisabled: () => this.disabled(),
    onValueRequest: value => this.value.set(value),
    onSelectionChange: (value, label) => this.selectionChange.emit({ value, label }),
    onUpdate: () => this.revision.update(value => value + 1),
  })
  readonly resolvedValue = computed(() => { this.revision(); return this.value() ?? this.defaultValue() ?? this.controller.value })
  readonly nativeOptions = computed(() => this.options().filter(option => option.value !== ''))
  readonly missingOption = computed(() => this.resolvedValue() && !this.options().some(option => option.value === this.resolvedValue()))

  constructor() {
    const destroy = inject(DestroyRef)
    afterNextRender(() => {
      // Inputs are available after the first render, including the reset default.
      if (this.value() === undefined && this.defaultValue() !== undefined) this.value.set(this.defaultValue())
      this.controller.setValue(this.defaultValue() ?? '')
      const dispose = this.controller.connect(this.field()!.nativeElement)
      destroy.onDestroy(dispose)
    })
    afterRenderEffect(() => { this.resolvedValue(); this.options(); this.controller.sync() })
  }
}
