import '@umstack/core/css/date-input'
import { DateFieldState, dateSegmentKey, parseDateValue } from '@umstack/core'
import type { DateFieldOptions, DateSegmentType, CalendarIdentifier, DateGranularity, ValidationBehavior } from '@umstack/core'
import { createXIcon } from '../icons.js'

let dateInputId = 0
export class UmDateInput extends HTMLElement {
  static observedAttributes = ['value', 'default-value', 'placeholder-value', 'name', 'label', 'aria-label', 'description', 'error-message', 'placeholder', 'min', 'max', 'required', 'disabled', 'readonly', 'locale', 'calendar', 'granularity', 'hour-cycle', 'time-zone', 'hide-time-zone', 'unavailable-dates', 'variant', 'color', 'size', 'radius', 'label-placement', 'clearable', 'full-width', 'validation-behavior']
  protected _id = `um-date-input-${++dateInputId}`
  protected _state: DateFieldState | undefined
  protected _wrapper: HTMLDivElement | undefined
  protected _end: HTMLSpanElement | undefined
  protected _field: HTMLDivElement | undefined
  protected _proxy: HTMLInputElement | undefined
  private _segments: HTMLDivElement | undefined
  private _label: HTMLLabelElement | undefined
  private _description: HTMLParagraphElement | undefined
  private _error: HTMLParagraphElement | undefined
  private _clear: HTMLButtonElement | undefined
  private _events: AbortController | undefined
  private _initialValue = ''
  private _showValidation = false
  private _editing: HTMLInputElement | undefined
  private _segmentSignature = ''
  private _predicate: DateFieldOptions['isDateUnavailable']

  connectedCallback() {
    if (!this._state) {
      this._initialValue = this.getAttribute('value') ?? this.getAttribute('default-value') ?? ''
      this._state = new DateFieldState({ ...this._options(), defaultValue: this._initialValue })
    }
    if (!this._wrapper) this._build()
    this._events?.abort()
    this._events = new AbortController()
    const { signal } = this._events
    this._proxy!.form?.addEventListener('reset', event => setTimeout(() => {
      if (event.defaultPrevented || signal.aborted) return
      this._editing = undefined
      this._state!.reset()
      this._showValidation = false
      this._patch()
    }, 0), { signal })
    this._patch()
  }
  disconnectedCallback() { this._events?.abort() }
  attributeChangedCallback(name: string, old: string | null, value: string | null) {
    if (!this._state || old === value) return
    if (name === 'value') { this._editing = undefined; this._state.setValue(value ?? '') }
    this._patch()
  }
  get value() { return this._state?.serializedValue ?? this.getAttribute('value') ?? this.getAttribute('default-value') ?? '' }
  set value(value: string) {
    if (this._state) { this._editing = undefined; this._state.setValue(value); this._patch() }
    this.setAttribute('value', value)
  }
  get isDateUnavailable() { return this._predicate }
  set isDateUnavailable(value: DateFieldOptions['isDateUnavailable']) { this._predicate = value; if (this._state) this._patch() }
  checkValidity() { return this._proxy?.checkValidity() ?? true }
  reportValidity() { return this._proxy?.reportValidity() ?? true }
  override focus(options?: FocusOptions) { this._segments?.querySelector<HTMLInputElement>('input')?.focus(options) }

  protected _options(): DateFieldOptions {
    let unavailableDates: string[] = []
    try {
      const value = JSON.parse(this.getAttribute('unavailable-dates') || '[]')
      if (Array.isArray(value)) unavailableDates = value.filter(item => typeof item === 'string')
    } catch { /* Invalid JSON does not add unavailable dates. */ }
    return {
      defaultValue: this.getAttribute('default-value') ?? this._initialValue,
      placeholderValue: this.getAttribute('placeholder-value') ?? undefined,
      min: this.getAttribute('min') ?? undefined, max: this.getAttribute('max') ?? undefined,
      locale: this.getAttribute('locale') ?? undefined, calendar: this.getAttribute('calendar') as CalendarIdentifier | undefined,
      granularity: this.getAttribute('granularity') as DateGranularity | undefined,
      hourCycle: this.hasAttribute('hour-cycle') ? Number(this.getAttribute('hour-cycle')) as 12 | 24 : undefined,
      timeZone: this.getAttribute('time-zone') ?? undefined, hideTimeZone: this.hasAttribute('hide-time-zone'),
      required: this.hasAttribute('required'), disabled: this.hasAttribute('disabled'), readOnly: this.hasAttribute('readonly'),
      unavailableDates, isDateUnavailable: this._predicate,
    }
  }
  protected _changed(value: string) {
    this.dispatchEvent(new CustomEvent('um-value-change', { detail: { value }, bubbles: true, composed: true }))
  }
  protected _build() {
    const children = [...this.childNodes]
    const wrapper = this._wrapper = document.createElement('div')
    wrapper.className = 'date-input date-picker-wrapper'
    this._label = document.createElement('label')
    this._label.className = 'date-picker-label'
    this._label.id = `${this._id}-label`
    const field = this._field = document.createElement('div')
    field.className = 'date-picker-field-wrapper'
    const inner = document.createElement('div')
    inner.className = 'date-picker-field'
    const start = document.createElement('span')
    start.className = 'date-input-start'
    this._segments = document.createElement('div')
    this._segments.className = 'date-input-segments'
    this._segments.setAttribute('role', 'group')
    this._end = document.createElement('span')
    this._end.className = 'date-input-end'
    for (const child of children) (child instanceof HTMLElement && child.slot === 'start' ? start : this._end).append(child)
    this._proxy = document.createElement('input')
    this._proxy.className = 'date-input-proxy'
    this._proxy.type = 'text'
    this._proxy.tabIndex = -1
    this._proxy.setAttribute('aria-hidden', 'true')
    this._proxy.addEventListener('invalid', event => {
      event.preventDefault()
      this._showValidation = true
      this._patch()
      this.focus()
    })
    this._clear = document.createElement('button')
    this._clear.className = 'date-picker-clear-btn'
    this._clear.type = 'button'
    this._clear.setAttribute('aria-label', 'Clear date')
    this._clear.append(createXIcon())
    this._clear.addEventListener('click', () => {
      const value = this._state!.clear()
      if (value === undefined) return
      this._editing = undefined
      this._showValidation = true
      this._patch()
      this._changed(value)
      this.focus()
    })
    inner.append(start, this._segments, this._clear, this._end)
    field.append(inner)
    this._description = document.createElement('p')
    this._description.id = `${this._id}-description`
    this._description.className = 'date-picker-description'
    this._error = document.createElement('p')
    this._error.id = `${this._id}-error`
    this._error.className = 'date-picker-error'
    this._error.setAttribute('aria-live', 'polite')
    wrapper.append(this._label, field, this._proxy, this._description, this._error)
    wrapper.addEventListener('focusout', event => {
      if (event.relatedTarget instanceof Node && wrapper.contains(event.relatedTarget)) return
      queueMicrotask(() => {
        if (wrapper.isConnected && !wrapper.contains(document.activeElement)) { this._showValidation = true; this._patch() }
      })
    })
    this.replaceChildren(wrapper)
  }
  protected _patch() {
    if (!this._wrapper || !this._state) return
    const options = this._options()
    this._state.sync(options)
    const root = this._wrapper
    for (const name of ['variant', 'color', 'size', 'radius']) {
      const value = this.getAttribute(name)
      if (value) root.setAttribute(`data-${name}`, value)
      else root.removeAttribute(`data-${name}`)
    }
    root.dataset.labelPlacement = this.getAttribute('label-placement') || 'outside'
    const flag = (name: string, value: boolean) => { if (value) root.setAttribute(name, 'true'); else root.removeAttribute(name) }
    flag('data-disabled', !!options.disabled)
    flag('data-required', !!options.required)
    flag('data-full-width', this.hasAttribute('full-width'))
    flag('data-has-value', !this._state.empty)
    const label = this.getAttribute('label') ?? ''
    this._label!.textContent = label
    this._label!.hidden = !label
    const inside = root.dataset.labelPlacement === 'inside'
    if (inside && this._label!.parentElement !== this._field) this._field!.prepend(this._label!)
    else if (!inside && this._label!.parentElement !== root) root.prepend(this._label!)
    const name = this.getAttribute('aria-label') || label || 'Date'
    this._segments!.setAttribute('aria-label', name)
    const behavior = (this.getAttribute('validation-behavior') ?? this.closest('um-form')?.getAttribute('validation-behavior') ?? 'native') as ValidationBehavior
    const validation = this.getAttribute('error-message') || this._state.validationMessage
    const error = this.getAttribute('error-message') || (this._showValidation || behavior === 'aria' ? validation : '')
    flag('data-invalid', !!error)
    this._description!.textContent = this.getAttribute('description') ?? (this._state.empty ? this.getAttribute('placeholder') : '') ?? ''
    this._description!.hidden = !this._description!.textContent
    this._error!.textContent = error
    this._error!.hidden = !error
    const described = [!this._description!.hidden && this._description!.id, error && this._error!.id].filter(Boolean).join(' ')
    this._proxy!.name = this.getAttribute('name') ?? ''
    this._proxy!.value = this._state.serializedValue
    this._proxy!.disabled = !!options.disabled
    this._proxy!.readOnly = !!options.readOnly
    this._proxy!.required = !!options.required && behavior === 'native'
    this._proxy!.setCustomValidity(behavior === 'native' ? validation : '')
    this._clear!.hidden = !this.hasAttribute('clearable') || this._state.empty
    this._clear!.disabled = !!options.disabled || !!options.readOnly
    const segments = this._state.segments
    const signature = segments.map(segment => segment.type).join(',')
    if (signature !== this._segmentSignature) {
      this._segmentSignature = signature
      this._segments!.replaceChildren(...segments.map((segment, index) => {
        if (!segment.editable) {
          const literal = document.createElement('span')
          literal.dataset.literal = String(index)
          literal.setAttribute('aria-hidden', 'true')
          return literal
        }
        const input = document.createElement('input')
        input.type = 'text'
        input.id = `${this._id}-${segment.type}`
        input.className = 'date-input-segment'
        input.dataset.segment = segment.type
        input.setAttribute('role', 'spinbutton')
        input.inputMode = segment.type === 'dayPeriod' ? 'text' : 'numeric'
        input.autocomplete = 'off'
        input.addEventListener('focus', () => input.select())
        input.addEventListener('blur', () => { this._editing = undefined; this._patch() })
        input.addEventListener('input', () => {
          this._editing = input
          this._showValidation = true
          const result = this._state!.input(segment.type as DateSegmentType, input.value)
          this._patch()
          if (result.value !== undefined) this._changed(result.value)
          if (result.advance) this._moveSegment(input, 1)
        })
        input.addEventListener('keydown', event => {
          if (event.altKey || event.ctrlKey || event.metaKey) return
          const result = dateSegmentKey(this._state!, segment.type as DateSegmentType, event.key, getComputedStyle(this._segments!).direction === 'rtl')
          if (!result.handled) return
          event.preventDefault()
          this._editing = undefined
          this._showValidation = true
          this._patch()
          if (result.value !== undefined) this._changed(result.value)
          if (result.move) this._moveSegment(input, result.move)
          else input.select()
        })
        input.addEventListener('paste', event => {
          const value = event.clipboardData?.getData('text').trim()
          const current = this._options()
          if (!value || !parseDateValue(value) || current.disabled || current.readOnly) return
          event.preventDefault()
          this._editing = undefined
          const next = this._state!.setValue(value)
          this._patch()
          this._changed(next)
        })
        return input
      }))
    }
    segments.forEach((segment, index) => {
      const element = this._segments!.children[index] as HTMLElement
      if (!segment.editable) { element.textContent = segment.text; return }
      const input = element as HTMLInputElement
      if (input !== this._editing) input.value = segment.text
      input.placeholder = segment.placeholder ?? ''
      input.size = Math.max(segment.placeholder?.length ?? 2, segment.text.length)
      input.maxLength = segment.type === 'dayPeriod' ? 16 : String(segment.max).length
      input.disabled = !!options.disabled
      input.readOnly = !!options.readOnly
      input.setAttribute('aria-label', `${name} ${segment.label}`)
      input.setAttribute('aria-invalid', String(!!error))
      input.setAttribute('aria-valuemin', String(segment.min))
      input.setAttribute('aria-valuemax', String(segment.max))
      if (segment.value === undefined) input.removeAttribute('aria-valuenow')
      else input.setAttribute('aria-valuenow', String(segment.value))
      input.setAttribute('aria-valuetext', segment.valueText || 'Empty')
      if (described) input.setAttribute('aria-describedby', described)
      else input.removeAttribute('aria-describedby')
    })
    this._label!.htmlFor = this._segments!.querySelector('input')?.id ?? ''
  }
  private _moveSegment(input: HTMLInputElement, direction: number) {
    const fields = [...this._segments!.querySelectorAll('input')]
    fields[fields.indexOf(input) + direction]?.focus()
  }
}
