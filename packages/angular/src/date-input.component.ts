import '@umstack/core/css/date-input'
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
import { cls, DateFieldState, dateSegmentKey, parseDateValue, xIcon } from '@umstack/core'
import type {
  CalendarIdentifier,
  DateFieldOptions,
  DateGranularity,
  DateSegment,
  DateSegmentType,
  InputVariant,
  LabelPlacement,
  Radius,
  SemanticColor,
  Size,
  ValidationBehavior,
} from '@umstack/core'

export type { CalendarIdentifier, DateFieldOptions, DateGranularity, DateSegment, DateSegmentType }

let nextDateInputId = 0

type PendingFocus =
  | { kind: 'first' }
  | { kind: 'move'; from: HTMLInputElement; direction: number }
  | { kind: 'select' }

@Component({
  selector: 'um-date-input',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { style: 'display: contents' },
  template: `
    <div
      #rootEl
      [class]="cls('date-input date-picker-wrapper', class())"
      [attr.data-variant]="variant() ?? null"
      [attr.data-color]="color() ?? null"
      [attr.data-size]="size() ?? null"
      [attr.data-radius]="radius() ?? null"
      [attr.data-label-placement]="labelPlacement() ?? 'outside'"
      [attr.data-full-width]="fullWidth() !== false ? 'true' : null"
      [attr.data-has-value]="!view().empty ? 'true' : null"
      [attr.data-disabled]="disabled() ? 'true' : null"
      [attr.data-required]="required() ? 'true' : null"
      [attr.data-invalid]="view().error ? 'true' : null"
      (focusout)="onFocusOut($event)"
    >
      @if (label() && labelPlacement() !== 'inside') {
        <label class="date-picker-label" [id]="id + '-label'" [for]="id + '-' + view().firstEditable">{{ label() }}</label>
      }
      <div class="date-picker-field-wrapper">
        @if (label() && labelPlacement() === 'inside') {
          <label class="date-picker-label" [id]="id + '-label'" [for]="id + '-' + view().firstEditable">{{ label() }}</label>
        }
        <div class="date-picker-field">
          <span class="date-input-start"><ng-content select="[startContent]" /></span>
          <div class="date-input-segments" role="group" [attr.aria-label]="view().accessibleName">
            @for (segment of view().segments; track segment.editable ? segment.type : segment.type + '-' + $index) {
              @if (segment.editable) {
                <input
                  type="text"
                  [id]="id + '-' + segment.type"
                  class="date-input-segment"
                  [attr.data-segment]="segment.type"
                  role="spinbutton"
                  [attr.inputmode]="segment.type === 'dayPeriod' ? 'text' : 'numeric'"
                  autocomplete="off"
                  [value]="segmentValue(segment)"
                  [placeholder]="segment.placeholder ?? ''"
                  [size]="segmentSize(segment)"
                  [maxLength]="segmentMaxLength(segment)"
                  [disabled]="disabled() ?? false"
                  [readOnly]="readOnly() ?? false"
                  [attr.aria-label]="view().accessibleName + ' ' + (segment.label ?? segment.type)"
                  [attr.aria-describedby]="view().described ?? null"
                  [attr.aria-invalid]="view().error ? 'true' : 'false'"
                  [attr.aria-valuemin]="segment.min ?? null"
                  [attr.aria-valuemax]="segment.max ?? null"
                  [attr.aria-valuenow]="segment.value ?? null"
                  [attr.aria-valuetext]="segment.valueText || 'Empty'"
                  (focus)="onSegmentFocus($event)"
                  (blur)="onSegmentBlur()"
                  (input)="onSegmentInput(segment, $event)"
                  (keydown)="onSegmentKeydown(segment, $event)"
                  (paste)="onSegmentPaste($event)"
                />
              } @else {
                <span aria-hidden="true">{{ segment.text }}</span>
              }
            }
          </div>
          @if (clearable() && !view().empty) {
            <button
              type="button"
              class="date-picker-clear-btn"
              aria-label="Clear date"
              [disabled]="disabled() || readOnly() || false"
              (click)="clear()"
            >
              <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path [attr.d]="xIcon" />
              </svg>
            </button>
          }
          <span class="date-input-end"><ng-content select="[endContent]" /></span>
        </div>
      </div>
      <input
        #proxyEl
        type="text"
        class="date-input-proxy"
        [attr.name]="name() ?? null"
        [value]="view().serializedValue"
        tabindex="-1"
        aria-hidden="true"
        [disabled]="disabled() ?? false"
        [readOnly]="readOnly() ?? false"
        [required]="view().behavior === 'native' && !!required()"
        (invalid)="onProxyInvalid($event)"
      />
      @if (view().description) {
        <p [id]="id + '-description'" class="date-picker-description">{{ view().description }}</p>
      }
      <p [id]="id + '-error'" class="date-picker-error" aria-live="polite" [hidden]="!view().error">{{ view().error }}</p>
    </div>
  `,
})
export class UmDateInput {
  readonly value = input<string | undefined>(undefined)
  readonly defaultValue = input<string | undefined>(undefined)
  readonly placeholderValue = input<string | undefined>(undefined)
  readonly locale = input<string | undefined>(undefined)
  readonly calendar = input<CalendarIdentifier | undefined>(undefined)
  readonly granularity = input<DateGranularity | undefined>(undefined)
  readonly hourCycle = input<12 | 24 | undefined>(undefined)
  readonly timeZone = input<string | undefined>(undefined)
  readonly hideTimeZone = input<boolean | undefined>(undefined)
  readonly min = input<string | undefined>(undefined)
  readonly max = input<string | undefined>(undefined)
  readonly unavailableDates = input<readonly string[] | undefined>(undefined)
  readonly isDateUnavailable = input<((date: string) => boolean) | undefined>(undefined)
  readonly disabled = input<boolean | undefined>(undefined)
  readonly readOnly = input<boolean | undefined>(undefined)
  readonly required = input<boolean | undefined>(undefined)
  readonly name = input<string | undefined>(undefined)
  readonly label = input<string | undefined>(undefined)
  readonly ariaLabel = input<string | undefined>(undefined, { alias: 'aria-label' })
  readonly description = input<string | undefined>(undefined)
  readonly errorMessage = input<string | undefined>(undefined)
  readonly placeholder = input<string | undefined>(undefined)
  readonly validationBehavior = input<ValidationBehavior | undefined>(undefined)
  readonly variant = input<InputVariant | undefined>(undefined)
  readonly color = input<SemanticColor | undefined>(undefined)
  readonly size = input<Size | undefined>(undefined)
  readonly radius = input<Radius | undefined>(undefined)
  readonly labelPlacement = input<LabelPlacement | undefined>('outside')
  readonly clearable = input<boolean | undefined>(undefined)
  readonly fullWidth = input<boolean | undefined>(true)
  readonly class = input<string | undefined>(undefined)

  readonly valueChange = output<string>()

  protected readonly cls = cls
  protected readonly xIcon = xIcon
  protected readonly id = `um-date-input-${++nextDateInputId}`

  private readonly rootEl = viewChild<ElementRef<HTMLElement>>('rootEl')
  private readonly proxyEl = viewChild<ElementRef<HTMLInputElement>>('proxyEl')
  private readonly version = signal(0)
  private readonly showValidation = signal(false)
  private readonly noValidate = signal(false)
  private state: DateFieldState | undefined
  private editing: { type: string; text: string } | undefined
  private pendingFocus: PendingFocus | undefined

  private readonly options = computed<DateFieldOptions>(() => ({
    value: this.value(),
    defaultValue: this.defaultValue(),
    placeholderValue: this.placeholderValue(),
    locale: this.locale(),
    calendar: this.calendar(),
    granularity: this.granularity(),
    hourCycle: this.hourCycle(),
    timeZone: this.timeZone(),
    hideTimeZone: this.hideTimeZone(),
    min: this.min(),
    max: this.max(),
    unavailableDates: this.unavailableDates(),
    isDateUnavailable: this.isDateUnavailable(),
    disabled: this.disabled(),
    readOnly: this.readOnly(),
    required: this.required(),
  }))

  protected readonly view = computed(() => {
    this.version()
    const opts = this.options()
    if (!this.state) this.state = new DateFieldState(opts)
    else this.state.sync(opts)
    const accessibleName = this.ariaLabel() || this.label() || 'Date'
    const behavior: ValidationBehavior = this.validationBehavior() ?? (this.noValidate() ? 'aria' : 'native')
    const validation = this.errorMessage() || this.state.validationMessage
    const error = this.errorMessage() || (this.showValidation() || behavior === 'aria' ? validation : '')
    const description = this.description() ?? (this.state.empty ? this.placeholder() : undefined)
    const described = [description && `${this.id}-description`, error && `${this.id}-error`].filter(Boolean).join(' ') || undefined
    const segments = this.state.segments
    const firstEditable = segments.find((segment) => segment.editable)?.type ?? ''
    return {
      accessibleName,
      behavior,
      validation,
      error,
      description,
      described,
      segments,
      firstEditable,
      empty: this.state.empty,
      serializedValue: this.state.serializedValue,
    }
  })

  constructor() {
    const destroyRef = inject(DestroyRef)

    afterRenderEffect(() => {
      const current = this.view()
      untracked(() => {
        this.syncProxy(current.serializedValue, current.behavior, current.validation)
        this.flushPendingFocus()
      })
    })

    afterNextRender(() => {
      const root = this.rootEl()?.nativeElement
      const form = root?.closest('form')
      if (!form) return
      let active = true
      const updateForm = () => {
        this.noValidate.set(form.noValidate)
      }
      const onReset = (event: Event) => {
        queueMicrotask(() => {
          if (!active || event.defaultPrevented) return
          this.editing = undefined
          this.state?.reset()
          this.showValidation.set(false)
          this.version.update((v) => v + 1)
          const current = this.view()
          this.syncProxy(current.serializedValue, current.behavior, current.validation)
        })
      }
      updateForm()
      form.addEventListener('reset', onReset)
      const observer = typeof MutationObserver !== 'undefined' ? new MutationObserver(updateForm) : undefined
      observer?.observe(form, { attributes: true, attributeFilter: ['novalidate'] })
      destroyRef.onDestroy(() => {
        active = false
        form.removeEventListener('reset', onReset)
        observer?.disconnect()
      })
    })
  }

  protected segmentValue(segment: DateSegment): string {
    return this.editing?.type === segment.type ? this.editing.text : segment.text
  }

  protected segmentSize(segment: DateSegment): number {
    return Math.max(segment.placeholder?.length ?? 2, segment.text.length)
  }

  protected segmentMaxLength(segment: DateSegment): number {
    return segment.type === 'dayPeriod' ? 16 : String(segment.max ?? 99).length
  }

  protected onSegmentFocus(event: FocusEvent): void {
    ;(event.target as HTMLInputElement).select?.()
  }

  protected onSegmentBlur(): void {
    this.editing = undefined
    this.version.update((v) => v + 1)
  }

  protected onSegmentInput(segment: DateSegment, event: Event): void {
    const input = event.target as HTMLInputElement
    const state = this.ensureState()
    this.editing = { type: segment.type, text: input.value }
    this.showValidation.set(true)
    const result = state.input(segment.type as DateSegmentType, this.editing.text)
    if (result.advance) this.pendingFocus = { kind: 'move', from: input, direction: 1 }
    this.commitChange(result.value)
  }

  protected onSegmentKeydown(segment: DateSegment, event: KeyboardEvent): void {
    if (event.altKey || event.ctrlKey || event.metaKey) return
    const input = event.target as HTMLInputElement
    const state = this.ensureState()
    const rtl = typeof getComputedStyle !== 'undefined' && getComputedStyle(input).direction === 'rtl'
    const result = dateSegmentKey(state, segment.type as DateSegmentType, event.key, rtl)
    if (!result.handled) return
    event.preventDefault()
    this.editing = undefined
    this.showValidation.set(true)
    if (result.move) this.pendingFocus = { kind: 'move', from: input, direction: result.move }
    else this.pendingFocus = { kind: 'select' }
    this.commitChange(result.value)
  }

  protected onSegmentPaste(event: ClipboardEvent): void {
    const value = event.clipboardData?.getData('text').trim()
    if (!value || !parseDateValue(value) || this.disabled() || this.readOnly()) return
    event.preventDefault()
    this.editing = undefined
    const state = this.ensureState()
    this.commitChange(state.setValue(value))
  }

  protected clear(): void {
    const state = this.ensureState()
    this.editing = undefined
    this.showValidation.set(true)
    this.pendingFocus = { kind: 'first' }
    this.commitChange(state.clear())
  }

  protected onFocusOut(event: FocusEvent): void {
    const root = this.rootEl()?.nativeElement
    if (event.relatedTarget instanceof Node && root?.contains(event.relatedTarget)) return
    queueMicrotask(() => {
      if (root && !root.contains(document.activeElement)) {
        this.showValidation.set(true)
        this.version.update((v) => v + 1)
      }
    })
  }

  protected onProxyInvalid(event: Event): void {
    event.preventDefault()
    this.showValidation.set(true)
    this.pendingFocus = { kind: 'first' }
    this.version.update((v) => v + 1)
  }

  private commitChange(value: string | undefined): void {
    this.version.update((v) => v + 1)
    const current = this.view()
    this.syncProxy(current.serializedValue, current.behavior, current.validation)
    if (value !== undefined) this.valueChange.emit(value)
  }

  private syncProxy(serializedValue: string, behavior: ValidationBehavior, validation: string): void {
    const proxy = this.proxyEl()?.nativeElement
    if (!proxy) return
    if (proxy.value !== serializedValue) proxy.value = serializedValue
    proxy.disabled = Boolean(this.disabled())
    proxy.readOnly = Boolean(this.readOnly())
    proxy.required = behavior === 'native' && Boolean(this.required())
    proxy.setCustomValidity(behavior === 'native' ? validation : '')
  }

  private flushPendingFocus(): void {
    const pending = this.pendingFocus
    if (!pending) return
    this.pendingFocus = undefined
    const root = this.rootEl()?.nativeElement
    if (!root) return
    if (pending.kind === 'first') {
      root.querySelector<HTMLInputElement>('[data-segment]')?.focus()
    } else if (pending.kind === 'move') {
      const fields = [...root.querySelectorAll<HTMLInputElement>('[data-segment]')]
      fields[fields.indexOf(pending.from) + pending.direction]?.focus()
    } else if (pending.kind === 'select') {
      ;(document.activeElement as HTMLInputElement | null)?.select?.()
    }
  }

  private ensureState(): DateFieldState {
    if (!this.state) this.state = new DateFieldState(this.options())
    return this.state
  }
}
