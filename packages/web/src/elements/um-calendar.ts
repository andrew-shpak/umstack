import '@umstack/core/css/calendar'
import { CalendarState } from '@umstack/core'
import type { CalendarOptions, CalendarIdentifier, DayOfWeek } from '@umstack/core'

let calendarId = 0

export class UmCalendar extends HTMLElement {
  static observedAttributes = ['value', 'default-value', 'focused-value', 'locale', 'calendar', 'first-day-of-week', 'visible-months', 'fixed-weeks', 'min', 'max', 'unavailable-dates', 'disabled', 'readonly', 'show-month-and-year-pickers', 'label', 'aria-label', 'color', 'description', 'error-message']
  private _state: CalendarState | undefined
  private _root: HTMLDivElement | undefined
  private _months: HTMLDivElement | undefined
  private _title: HTMLDivElement | undefined
  private _previous: HTMLButtonElement | undefined
  private _next: HTMLButtonElement | undefined
  private _picker: HTMLDivElement | undefined
  private _month: HTMLSelectElement | undefined
  private _year: HTMLInputElement | undefined
  private _helper: HTMLParagraphElement | undefined
  private _predicate: CalendarOptions['isDateUnavailable']
  private _signature = ''

  connectedCallback() {
    if (!this._state) this._state = new CalendarState({ ...this._options(), defaultValue: this.getAttribute('value') ?? this.getAttribute('default-value') ?? '', defaultFocusedValue: this.getAttribute('focused-value') ?? undefined })
    if (!this._root) this._build()
    this._patch()
  }
  attributeChangedCallback(name: string, old: string | null, value: string | null) {
    if (!this._state || old === value) return
    if (name === 'value') this._state.setValue(value ?? '')
    if (name === 'focused-value' && value) this._state.focus(value)
    this._patch()
  }
  get value() { return this._state?.value ?? this.getAttribute('value') ?? this.getAttribute('default-value') ?? '' }
  set value(value: string) {
    if (this._state && this._state.value !== value) { this._state.setValue(value); this._patch() }
    this.setAttribute('value', value)
  }
  get focusedValue() { return this._state?.focusedValue ?? '' }
  get isDateUnavailable() { return this._predicate }
  set isDateUnavailable(value: CalendarOptions['isDateUnavailable']) { this._predicate = value; if (this._root) this._patch() }
  focusDate(value?: string) {
    if (!this._state) return
    if (value) this._state.focus(value)
    this._patch()
    this._root!.querySelector<HTMLButtonElement>('[data-date][tabindex="0"]')?.focus()
  }
  private _options(): CalendarOptions {
    let unavailableDates: string[] = []
    try {
      const value = JSON.parse(this.getAttribute('unavailable-dates') || '[]')
      if (Array.isArray(value)) unavailableDates = value.filter(item => typeof item === 'string')
    } catch { /* An invalid attribute contributes no unavailable dates. */ }
    return {
      locale: this.getAttribute('locale') ?? undefined, calendar: this.getAttribute('calendar') as CalendarIdentifier | undefined,
      firstDayOfWeek: this.getAttribute('first-day-of-week') as DayOfWeek | undefined,
      visibleMonths: Number(this.getAttribute('visible-months') ?? 1), fixedWeeks: this.hasAttribute('fixed-weeks'),
      min: this.getAttribute('min') ?? undefined, max: this.getAttribute('max') ?? undefined,
      disabled: this.hasAttribute('disabled'), readOnly: this.hasAttribute('readonly'), unavailableDates, isDateUnavailable: this._predicate,
    }
  }
  private _build() {
    const root = this._root = document.createElement('div')
    root.className = 'calendar'
    root.setAttribute('role', 'group')
    const header = document.createElement('div')
    header.className = 'calendar-header'
    const button = (label: string, text: string, direction: -1 | 1) => {
      const node = document.createElement('button')
      node.type = 'button'
      node.className = 'calendar-nav-button'
      node.setAttribute('aria-label', label)
      node.textContent = text
      node.addEventListener('click', () => { this._state!.page(direction); this._patch(); this._notifyFocus() })
      return node
    }
    this._previous = button('Previous month', '‹', -1)
    this._next = button('Next month', '›', 1)
    this._title = document.createElement('div')
    this._title.className = 'calendar-title'
    this._title.setAttribute('aria-live', 'polite')
    this._title.setAttribute('aria-atomic', 'true')
    header.append(this._previous, this._title, this._next)
    this._picker = document.createElement('div')
    this._picker.className = 'calendar-pickers'
    this._month = document.createElement('select')
    this._month.setAttribute('aria-label', 'Month')
    this._year = document.createElement('input')
    this._year.type = 'number'
    this._year.setAttribute('aria-label', 'Year')
    this._year.min = '1'
    const pick = () => { this._state!.setMonthYear(Number(this._month!.value), Number(this._year!.value)); this._patch(); this._notifyFocus() }
    this._month.addEventListener('change', pick)
    this._year.addEventListener('change', pick)
    this._picker.append(this._month, this._year)
    this._months = document.createElement('div')
    this._months.className = 'calendar-months'
    this._helper = document.createElement('p')
    this._helper.className = 'calendar-helper'
    this._helper.id = `um-calendar-${++calendarId}-helper`
    root.append(header, this._picker, this._months, this._helper)
    root.addEventListener('keydown', event => {
      if (!(event.target instanceof HTMLElement) || !event.target.hasAttribute('data-date')) return
      if (this._state!.key(event.key, event.shiftKey, getComputedStyle(root).direction === 'rtl')) {
        event.preventDefault()
        this._patch()
        root.querySelector<HTMLButtonElement>('[data-date][tabindex="0"]')?.focus()
        this._notifyFocus()
      }
    })
    root.addEventListener('focusin', event => {
      const value = (event.target as HTMLElement).dataset.date
      if (value && value !== this._state!.focusedValue) {
        this._state!.focus(value)
        for (const button of root.querySelectorAll<HTMLButtonElement>('[data-date]')) button.tabIndex = button === event.target ? 0 : -1
        this._notifyFocus()
      }
    })
    this.replaceChildren(root)
  }
  private _notifyFocus() { this.dispatchEvent(new CustomEvent('um-focus-change', { detail: { value: this.focusedValue }, bubbles: true, composed: true })) }
  private _patch() {
    if (!this._root || !this._state) return
    this._state.sync(this._options())
    const root = this._root
    root.setAttribute('aria-label', this.getAttribute('aria-label') || this.getAttribute('label') || 'Calendar')
    root.setAttribute('aria-disabled', String(this.hasAttribute('disabled')))
    root.dataset.color = this.getAttribute('color') || 'primary'
    this._previous!.disabled = this._state.previousDisabled
    this._next!.disabled = this._state.nextDisabled
    const months = this._state.months
    this._title!.textContent = months.map(month => month.title).join(' – ')
    this._picker!.hidden = !this.hasAttribute('show-month-and-year-pickers')
    const options = Array.from({ length: this._state.monthsInYear }, (_, index) => ({ value: String(index + 1), text: this._state!.monthLabel(index + 1) }))
    if (JSON.stringify(options) !== this._month!.dataset.options) {
      this._month!.replaceChildren(...options.map(option => new Option(option.text, option.value)))
      this._month!.dataset.options = JSON.stringify(options)
    }
    this._month!.value = String(this._state.month)
    this._year!.value = String(this._state.year)
    this._year!.max = String(this._state.yearsInEra)
    this._month!.disabled = this._year!.disabled = this.hasAttribute('disabled')
    this._helper!.textContent = this.getAttribute('error-message') || this.getAttribute('description') || ''
    this._helper!.hidden = !this._helper!.textContent
    if (this._helper!.hidden) root.removeAttribute('aria-describedby')
    else root.setAttribute('aria-describedby', this._helper!.id)
    this._helper!.toggleAttribute('data-invalid', this.hasAttribute('error-message'))
    const signature = JSON.stringify([months, this.hasAttribute('readonly')])
    if (signature === this._signature) return
    this._signature = signature
    const hadDayFocus = document.activeElement instanceof HTMLElement && root.contains(document.activeElement) && document.activeElement.hasAttribute('data-date')
    this._months!.replaceChildren(...months.map(month => {
      const table = document.createElement('table')
      table.className = 'calendar-grid'
      table.setAttribute('role', 'grid')
      table.setAttribute('aria-label', month.title)
      table.setAttribute('aria-readonly', String(this.hasAttribute('readonly')))
      const head = table.createTHead().insertRow()
      for (const weekday of month.weekdays) {
        const th = document.createElement('th')
        th.scope = 'col'
        th.abbr = weekday.long
        th.textContent = weekday.short
        head.append(th)
      }
      const body = table.createTBody()
      for (const week of month.weeks) {
        const row = body.insertRow()
        for (const day of week) {
          const cell = row.insertCell()
          cell.setAttribute('aria-selected', String(day.selected))
          const button = document.createElement('button')
          button.type = 'button'
          button.className = 'calendar-day'
          button.dataset.date = day.value
          button.textContent = day.text
          button.tabIndex = day.focused && !day.disabled ? 0 : -1
          button.disabled = day.disabled
          button.setAttribute('aria-label', day.label)
          button.setAttribute('aria-disabled', String(day.disabled || day.unavailable))
          if (day.today) button.setAttribute('aria-current', 'date')
          for (const key of ['selected', 'today', 'outside', 'unavailable'] as const) if (day[key]) button.setAttribute(`data-${key}`, 'true')
          button.addEventListener('click', () => {
            const value = this._state!.select(day.value)
            if (value === undefined) return
            this._patch()
            this.dispatchEvent(new CustomEvent('um-value-change', { detail: { value }, bubbles: true, composed: true }))
          })
          cell.append(button)
        }
      }
      return table
    }))
    if (hadDayFocus) root.querySelector<HTMLButtonElement>('[data-date][tabindex="0"]')?.focus()
  }
}
