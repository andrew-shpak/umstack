import '@umstack/core/css/date-picker'
import { calendarDate } from '@umstack/core'
import { UmDateInput } from './um-date-input.js'
import type { UmCalendar } from './um-calendar.js'

export class UmDatePicker extends UmDateInput {
  static override observedAttributes = [...UmDateInput.observedAttributes, 'first-day-of-week', 'visible-months', 'fixed-weeks', 'show-month-and-year-pickers']
  private _popover: HTMLDivElement | undefined
  private _calendar: UmCalendar | undefined
  private _selector: HTMLButtonElement | undefined
  private _opened = false

  override disconnectedCallback() {
    super.disconnectedCallback()
    this._opened = false
  }
  protected override _changed(value: string) {
    if (!value) this._close(false)
    super._changed(value)
  }
  protected override _build() {
    super._build()
    const selector = this._selector = document.createElement('button')
    selector.type = 'button'
    selector.className = 'date-picker-selector-button'
    selector.setAttribute('aria-label', 'Open calendar')
    selector.setAttribute('aria-haspopup', 'dialog')
    selector.setAttribute('aria-controls', `${this._id}-popover`)
    const icon = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
    icon.setAttribute('class', 'date-picker-selector-icon')
    icon.setAttribute('aria-hidden', 'true')
    icon.setAttribute('viewBox', '0 0 24 24')
    icon.setAttribute('fill', 'none')
    icon.setAttribute('stroke', 'currentColor')
    icon.setAttribute('stroke-width', '2')
    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path')
    path.setAttribute('d', 'M8 2v5m8-5v5M3 10h18M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Z')
    icon.append(path)
    selector.append(icon)
    selector.addEventListener('click', () => this._opened ? this._close(true) : this._open())
    this._end!.append(selector)
    const popover = this._popover = document.createElement('div')
    popover.id = `${this._id}-popover`
    popover.className = 'date-picker-popover'
    popover.setAttribute('popover', 'auto')
    popover.setAttribute('role', 'dialog')
    this._field!.style.setProperty('anchor-name', `--${this._id}-anchor`)
    popover.style.setProperty('position-anchor', `--${this._id}-anchor`)
    this._calendar = document.createElement('um-calendar') as UmCalendar
    const close = document.createElement('button')
    close.type = 'button'
    close.className = 'date-picker-close-calendar'
    close.textContent = 'Close calendar'
    close.addEventListener('click', () => this._close(true))
    popover.append(this._calendar, close)
    this._calendar.addEventListener('um-value-change', event => {
      event.stopPropagation()
      const value = this._state!.setDate((event as CustomEvent<{ value: string }>).detail.value)
      if (value === undefined) return
      this._patch()
      this._close(true)
      this._changed(value)
    })
    popover.addEventListener('toggle', event => {
      this._opened = (event as ToggleEvent).newState === 'open'
      this._selector!.setAttribute('aria-expanded', String(this._opened))
      this._wrapper!.toggleAttribute('data-open', this._opened)
    })
    popover.addEventListener('keydown', event => {
      if (event.key === 'Escape') { event.preventDefault(); event.stopPropagation(); this._close(true) }
    })
    this._wrapper!.addEventListener('keydown', event => {
      if (event.altKey && event.key === 'ArrowDown' || event.key === 'F4') { event.preventDefault(); this._open() }
    })
    this._wrapper!.addEventListener('focusout', event => {
      if (event.relatedTarget instanceof Node && this._wrapper!.contains(event.relatedTarget)) return
      queueMicrotask(() => {
        if (this._opened && !this._wrapper!.contains(document.activeElement)) this._close(false)
      })
    })
    this._wrapper!.append(popover)
  }
  protected override _patch() {
    super._patch()
    if (!this._calendar || !this._selector) return
    const options = this._options()
    this._selector.disabled = !!options.disabled || !!options.readOnly
    this._selector.setAttribute('aria-expanded', String(this._opened))
    this._popover!.setAttribute('aria-label', this.getAttribute('label') ? `${this.getAttribute('label')} calendar` : 'Choose date')
    for (const name of ['locale', 'calendar', 'min', 'max', 'unavailable-dates', 'disabled', 'readonly', 'first-day-of-week', 'visible-months', 'fixed-weeks', 'show-month-and-year-pickers', 'color']) {
      const value = this.getAttribute(name)
      if (value === null) this._calendar.removeAttribute(name)
      else if (this._calendar.getAttribute(name) !== value) this._calendar.setAttribute(name, value)
    }
    this._calendar.value = calendarDate(this._state!.value)?.toString() ?? ''
    if (this._calendar.isDateUnavailable !== this.isDateUnavailable) this._calendar.isDateUnavailable = this.isDateUnavailable
    if (this._selector.disabled && this._opened) this._close(false)
  }
  private _open() {
    if (this._opened || this._selector!.disabled) return
    this._opened = true
    this._patch()
    this._popover!.showPopover()
    this._calendar!.focusDate(calendarDate(this._state!.value)?.toString())
  }
  private _close(restoreFocus: boolean) {
    if (!this._opened) return
    this._opened = false
    this._popover!.hidePopover()
    this._selector!.setAttribute('aria-expanded', 'false')
    this._wrapper!.removeAttribute('data-open')
    if (restoreFocus) this._selector!.focus()
  }
}
