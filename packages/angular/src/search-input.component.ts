import {
  Component,
  ChangeDetectionStrategy,
  input,
  output,
  signal,
  viewChild,
  ElementRef,
  effect,
  inject,
  DestroyRef,
  TemplateRef,
} from '@angular/core'
import {
  cls,
  CopyController,
  SearchInputController,
  bindStepper,
  statDirectionLabels,
  statDirectionSymbols,
} from '@umstack/core'
import type {
  Size,
  Radius,
  Shadow,
  SemanticColor,
  Orientation,
  LabelPlacement,
  InputVariant,
  ButtonVariant,
  StatDirection,
  StatTone,
  CopyState,
} from '@umstack/core'
import '@umstack/core/css/input'
import '@umstack/core/css/search-input'

let nextId = 0
@Component({
  selector: 'um-search-input',
  standalone: true,
  imports: [],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { style: 'display: contents' },
  template: `
    <div
      [class]="cls('input-wrapper search-input-wrapper', p.class)"
      [attr.data-variant]="p.variant ?? 'bordered'"
      [attr.data-color]="p.color ?? 'default'"
      [attr.data-size]="p.size ?? 'md'"
      [attr.data-radius]="p.radius"
      [attr.data-label-placement]="p.labelPlacement ?? 'outside'"
      [attr.data-disabled]="p.disabled ? 'true' : undefined"
      [attr.data-required]="p.required ? 'true' : undefined"
      [attr.data-invalid]="p.errorMessage ? 'true' : undefined"
      [attr.data-filled]="displayValue() ? 'true' : undefined"
      [attr.data-disable-animation]="p.disableAnimation ? 'true' : undefined"
    >
      @if (p.label && p.labelPlacement !== 'inside') {
        <label class="input-label" [attr.for]="p.id ?? generatedId">{{
          p.label
        }}</label>
      }
      <div class="input-field-wrapper">
        @if (p.label && p.labelPlacement === 'inside') {
          <label class="input-label" [attr.for]="p.id ?? generatedId">{{
            p.label
          }}</label>
        }
        <div class="input-inner-wrapper">
          <svg
            class="search-input-icon"
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="1.5"
          >
            <circle cx="10.5" cy="10.5" r="7.5" />
            <path d="m16 16 5 5" /></svg
          ><input
            #inputEl
            class="input search-input"
            type="search"
            [id]="p.id ?? generatedId"
            [name]="p.name"
            [attr.form]="p.form"
            [placeholder]="p.placeholder ?? 'Search…'"
            [attr.autocomplete]="p.autoComplete ?? 'off'"
            [attr.aria-label]="
              p.ariaLabel ??
              (p.label || p.ariaLabelledby ? undefined : 'Search')
            "
            [attr.aria-labelledby]="p.ariaLabelledby"
            [attr.aria-describedby]="
              p.description || p.errorMessage
                ? (p.id ?? generatedId) + '-helper'
                : undefined
            "
            [attr.aria-invalid]="p.errorMessage ? true : undefined"
            [disabled]="p.disabled"
            [readOnly]="p.readOnly"
            [required]="p.required"
            [attr.minlength]="p.minLength"
            [attr.maxlength]="p.maxLength"
          />
          @if (p.clearable !== false && !p.disabled && !p.readOnly) {
            <button
              type="button"
              class="search-input-clear"
              [attr.aria-label]="
                p.clearLabel ?? 'Clear ' + (p.label ?? p.ariaLabel ?? 'search')
              "
              [disabled]="!displayValue()"
              [attr.tabindex]="displayValue() ? 0 : -1"
              (click)="controller?.clear()"
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
              >
                <path d="M6 6l12 12M6 18 18 6" />
              </svg>
            </button>
          }
        </div>
      </div>
      @if (p.description || p.errorMessage) {
        <div class="input-helper" [id]="(p.id ?? generatedId) + '-helper'">
          <span
            [class]="p.errorMessage ? 'input-error' : 'input-description'"
            >{{ p.errorMessage || p.description }}</span
          >
        </div>
      }
    </div>
  `,
})
export class UmSearchInput {
  readonly id = input<string | undefined>(undefined)
  readonly name = input<string | undefined>(undefined)
  readonly form = input<string | undefined>(undefined)
  readonly value = input<string | undefined>(undefined)
  readonly defaultValue = input<string | undefined>(undefined)
  readonly label = input<string | undefined>(undefined)
  readonly ariaLabel = input<string | undefined>(undefined)
  readonly ariaLabelledby = input<string | undefined>(undefined)
  readonly placeholder = input<string | undefined>(undefined)
  readonly clearLabel = input<string | undefined>(undefined)
  readonly description = input<string | undefined>(undefined)
  readonly errorMessage = input<string | undefined>(undefined)
  readonly autoComplete = input<string | undefined>(undefined)
  readonly disabled = input<boolean | undefined>(false)
  readonly readOnly = input<boolean | undefined>(false)
  readonly required = input<boolean | undefined>(false)
  readonly clearable = input<boolean | undefined>(undefined)
  readonly disableAnimation = input<boolean | undefined>(false)
  readonly minLength = input<number | undefined>(undefined)
  readonly maxLength = input<number | undefined>(undefined)
  readonly debounceMs = input<number | undefined>(undefined)
  readonly variant = input<InputVariant | undefined>(undefined)
  readonly size = input<Size | undefined>(undefined)
  readonly color = input<SemanticColor | undefined>(undefined)
  readonly radius = input<Radius | undefined>(undefined)
  readonly labelPlacement = input<LabelPlacement | undefined>(undefined)
  readonly class = input<string | undefined>(undefined)
  readonly generatedId = `um-search-input-${++nextId}`
  readonly cls = cls
  get p() {
    return {
      id: this.id(),
      name: this.name(),
      form: this.form(),
      value: this.value(),
      defaultValue: this.defaultValue(),
      label: this.label(),
      ariaLabel: this.ariaLabel(),
      ariaLabelledby: this.ariaLabelledby(),
      placeholder: this.placeholder(),
      clearLabel: this.clearLabel(),
      description: this.description(),
      errorMessage: this.errorMessage(),
      autoComplete: this.autoComplete(),
      disabled: this.disabled(),
      readOnly: this.readOnly(),
      required: this.required(),
      clearable: this.clearable(),
      disableAnimation: this.disableAnimation(),
      minLength: this.minLength(),
      maxLength: this.maxLength(),
      debounceMs: this.debounceMs(),
      variant: this.variant(),
      size: this.size(),
      color: this.color(),
      radius: this.radius(),
      labelPlacement: this.labelPlacement(),
      class: this.class(),
    }
  }
  readonly inputEl = viewChild.required<ElementRef<HTMLInputElement>>('inputEl')
  readonly displayValue = signal('')
  readonly valueChange = output<string>()
  readonly search = output<string>()
  readonly cleared = output<void>()
  controller: SearchInputController | undefined
  constructor() {
    effect(() => {
      const p = this.p
      this.controller?.sync()
      this.displayValue.set(
        this.controller?.value ?? p.value ?? p.defaultValue ?? '',
      )
    })
    inject(DestroyRef).onDestroy(() => this.controller?.dispose())
  }
  ngAfterViewInit() {
    const c = new SearchInputController(
      this.inputEl().nativeElement,
      () => ({
        ...this.p,
        onValueChange: (value) => this.valueChange.emit(value),
        onSearch: (value) => this.search.emit(value),
        onClear: () => this.cleared.emit(),
      }),
      () => this.displayValue.set(c.value),
    )
    this.controller = c
    this.displayValue.set(c.value)
  }
}
