import '@umstack/core/css/input'
import {
  afterNextRender,
  afterRenderEffect,
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  ElementRef,
  inject,
  input,
  output,
  signal,
  untracked,
  viewChild,
} from '@angular/core'
import { mergeAriaIds, xIcon } from '@umstack/core'
import type { InputVariant, SemanticColor, Size, Radius, LabelPlacement } from '@umstack/core'

let nextInputId = 0

@Component({
  selector: 'um-inp',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { style: 'display: contents' },
  template: `
    <div
      class="input-wrapper"
      [attr.data-variant]="variant() ?? null"
      [attr.data-color]="color() ?? null"
      [attr.data-size]="size() ?? null"
      [attr.data-radius]="radius() ?? null"
      [attr.data-label-placement]="resolvedLabelPlacement()"
      [attr.data-disabled]="disabled() ? 'true' : null"
      [attr.data-required]="required() ? 'true' : null"
      [attr.data-invalid]="isInvalid() ? 'true' : null"
    >
      @if (label() && resolvedLabelPlacement() !== 'inside') {
        <label [attr.for]="fieldId" class="input-label">{{ label() }}</label>
      }
      <div class="input-field-wrapper">
        @if (label() && resolvedLabelPlacement() === 'inside') {
          <label [attr.for]="fieldId" class="input-label">{{ label() }}</label>
        }
        <div class="input-inner-wrapper">
          <input
            #inputEl
            [id]="fieldId"
            class="input"
            [attr.type]="resolvedType()"
            [attr.name]="name() ?? null"
            [value]="currentValue()"
            [attr.placeholder]="placeholder() ?? ' '"
            [disabled]="disabled()"
            [readOnly]="readonly()"
            [required]="required()"
            [attr.autocomplete]="autocomplete() ?? null"
            [attr.minlength]="minLength() ?? null"
            [attr.maxlength]="maxLength() ?? null"
            [attr.min]="min() != null ? '' + min() : null"
            [attr.max]="max() != null ? '' + max() : null"
            [attr.step]="step() != null ? '' + step() : null"
            [attr.pattern]="pattern() ?? null"
            [attr.aria-label]="ariaLabel() ?? null"
            [attr.aria-labelledby]="ariaLabelledby() ?? null"
            [attr.aria-describedby]="resolvedDescribedby() ?? null"
            [attr.aria-invalid]="isInvalid() ? 'true' : null"
            (input)="onInput($event)"
            (compositionstart)="onCompositionStart()"
            (compositionend)="onCompositionEnd($event)"
          />
          @if (showClear()) {
            <button
              type="button"
              class="input-clear-btn"
              aria-label="Clear input"
              [attr.tabindex]="'-1'"
              (click)="onClear()"
            >
              <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path [attr.d]="xIcon" />
              </svg>
            </button>
          }
          <ng-content />
        </div>
      </div>
      @if (hasHelper()) {
        <div class="input-helper" [id]="fieldId + '-helper'">
          @if (errorMessage()) {
            <span class="input-error">{{ errorMessage() }}</span>
          } @else if (description()) {
            <span class="input-description">{{ description() }}</span>
          }
        </div>
      }
    </div>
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
  value = input<string | undefined>(undefined)
  defaultValue = input<string | undefined>(undefined)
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

  readonly valueChange = output<string>()
  clear = output<void>()

  readonly fieldId = `um-input-${++nextInputId}`
  protected readonly xIcon = xIcon

  private readonly inputEl = viewChild.required<ElementRef<HTMLInputElement>>('inputEl')
  private readonly hasDraft = signal(false)
  private readonly internalValue = signal('')
  // Owners accept or reject an edit during change detection. Restoring the field any earlier
  // would write the stale value back first and move the caret to the end of an accepted edit.
  private readonly syncRequest = signal(0)
  private initialValue = ''
  private composing = false
  private compositionDirty = false

  protected readonly currentValue = computed(() =>
    this.value() ?? (this.hasDraft() ? this.internalValue() : (this.defaultValue() ?? '')),
  )
  protected readonly resolvedLabelPlacement = computed(() => this.labelPlacement() ?? 'outside')
  protected readonly resolvedType = computed(() => this.type() ?? 'text')
  protected readonly isInvalid = computed(() => Boolean(this.errorMessage()))
  protected readonly hasHelper = computed(() => Boolean(this.errorMessage() || this.description()))
  protected readonly resolvedDescribedby = computed(() =>
    mergeAriaIds(this.ariaDescribedby(), this.hasHelper() ? `${this.fieldId}-helper` : undefined),
  )
  protected readonly showClear = computed(
    () => !this.noClear() && !this.disabled() && !this.readonly() && this.currentValue().length > 0,
  )

  constructor() {
    const destroyRef = inject(DestroyRef)

    afterRenderEffect(() => {
      this.currentValue()
      this.syncRequest()
      untracked(() => this.sync())
    })

    afterNextRender(() => {
      this.initialValue = this.defaultValue() ?? ''
      this.sync()
      const form = this.inputEl().nativeElement.form
      if (!form) return
      let active = true
      const onReset = (event: Event) => {
        queueMicrotask(() => {
          if (!active || event.defaultPrevented) return
          this.composing = false
          this.compositionDirty = false
          this.hasDraft.set(true)
          this.internalValue.set(this.initialValue)
          this.sync()
        })
      }
      form.addEventListener('reset', onReset)
      destroyRef.onDestroy(() => {
        active = false
        form.removeEventListener('reset', onReset)
      })
    })
  }

  private sync(): void {
    const el = this.inputEl()?.nativeElement
    if (!el) return
    el.defaultValue = this.initialValue
    const accepted = this.currentValue()
    if (!this.composing && el.value !== accepted) {
      el.value = accepted
    }
  }

  private requestSync(): void {
    this.syncRequest.update((count) => count + 1)
  }

  private commit(next: string): void {
    if (this.disabled() || this.readonly()) {
      this.sync()
      return
    }
    if (this.value() === undefined) {
      this.hasDraft.set(true)
      this.internalValue.set(next)
    }
    this.valueChange.emit(next)
    this.requestSync()
  }

  protected onInput(event: Event): void {
    if (this.disabled() || this.readonly()) {
      this.sync()
      return
    }
    if (this.composing || (event as InputEvent).isComposing) {
      this.compositionDirty = true
      return
    }
    this.commit((event.target as HTMLInputElement).value)
  }

  protected onCompositionStart(): void {
    this.composing = true
    this.compositionDirty = false
  }

  protected onCompositionEnd(event: Event): void {
    this.composing = false
    const next = (event.target as HTMLInputElement).value
    if (this.compositionDirty || next !== this.currentValue()) {
      this.compositionDirty = false
      this.commit(next)
    }
  }

  protected onClear(): void {
    if (this.disabled() || this.readonly() || !this.currentValue()) return
    this.composing = false
    this.compositionDirty = false
    if (this.value() === undefined) {
      this.hasDraft.set(true)
      this.internalValue.set('')
    }
    const el = this.inputEl().nativeElement
    el.value = ''
    el.focus()
    this.clear.emit()
    this.valueChange.emit('')
    this.requestSync()
  }
}
