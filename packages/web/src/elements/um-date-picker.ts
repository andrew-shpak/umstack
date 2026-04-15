import '@umstack/core/css/date-picker'
import { createXIcon } from '../icons.js'

let datePickerCounter = 0

interface CalendarDay {
  date: Date
  label: string
  selected: boolean
  today: boolean
  outside: boolean
  disabled: boolean
}

function padDatePart(value: number): string {
  return String(value).padStart(2, '0')
}

function formatDateValue(value: Date): string {
  return [
    String(value.getFullYear()),
    padDatePart(value.getMonth() + 1),
    padDatePart(value.getDate()),
  ].join('-')
}

function parseDateValue(value?: string | null): Date | undefined {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return undefined
  const [yearText, monthText, dayText] = value.split('-')
  const year = Number(yearText)
  const month = Number(monthText)
  const day = Number(dayText)
  const parsed = new Date(year, month - 1, day)
  if (
    parsed.getFullYear() !== year ||
    parsed.getMonth() !== month - 1 ||
    parsed.getDate() !== day
  ) {
    return undefined
  }
  return parsed
}

function getMonthStart(value: Date): Date {
  return new Date(value.getFullYear(), value.getMonth(), 1)
}

function addDays(value: Date, amount: number): Date {
  const next = new Date(value)
  next.setDate(next.getDate() + amount)
  return next
}

function addMonths(value: Date, amount: number): Date {
  return new Date(value.getFullYear(), value.getMonth() + amount, 1)
}

function isSameDay(left: Date, right: Date): boolean {
  return (
    left.getFullYear() === right.getFullYear() &&
    left.getMonth() === right.getMonth() &&
    left.getDate() === right.getDate()
  )
}

function getFirstDayOfWeek(): number {
  try {
    const weekInfo = (
      new Intl.Locale('en') as Intl.Locale & { weekInfo?: { firstDay?: number } }
    ).weekInfo
    const firstDay = weekInfo?.firstDay ?? 1
    return firstDay === 7 ? 0 : firstDay
  } catch {
    return 1
  }
}

function getWeekdayLabels(): string[] {
  const formatter = new Intl.DateTimeFormat('en', { weekday: 'short' })
  const firstDay = getFirstDayOfWeek()
  const baseSunday = new Date(2024, 0, 7)
  return Array.from({ length: 7 }, (_, index) => {
    const weekdayIndex = (firstDay + index) % 7
    return formatter.format(addDays(baseSunday, weekdayIndex))
  })
}

function getMonthTitle(value: Date): string {
  return new Intl.DateTimeFormat('en', { month: 'long', year: 'numeric' }).format(value)
}

function getCalendarDays(
  displayedMonth: Date,
  selectedDate: Date | undefined,
  minDate: Date | undefined,
  maxDate: Date | undefined,
): CalendarDay[] {
  const firstDayOfWeek = getFirstDayOfWeek()
  const monthStart = getMonthStart(displayedMonth)
  const startOffset = (monthStart.getDay() - firstDayOfWeek + 7) % 7
  const daysInMonth = new Date(
    displayedMonth.getFullYear(),
    displayedMonth.getMonth() + 1,
    0,
  ).getDate()
  const totalCells = Math.ceil((startOffset + daysInMonth) / 7) * 7
  const startDate = addDays(monthStart, -startOffset)
  const today = new Date()

  return Array.from({ length: totalCells }, (_, index): CalendarDay => {
    const date = addDays(startDate, index)
    const beforeMin = minDate ? date.getTime() < minDate.getTime() : false
    const afterMax = maxDate ? date.getTime() > maxDate.getTime() : false
    return {
      date,
      label: String(date.getDate()),
      selected: selectedDate ? isSameDay(date, selectedDate) : false,
      today: isSameDay(date, today),
      outside: date.getMonth() !== displayedMonth.getMonth(),
      disabled: beforeMin || afterMax,
    }
  })
}

function createCalendarIcon(): SVGSVGElement {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
  svg.classList.add('date-picker-selector-icon')
  svg.setAttribute('viewBox', '0 0 24 24')
  svg.setAttribute('fill', 'none')
  svg.setAttribute('stroke', 'currentColor')
  svg.setAttribute('stroke-width', '2')
  svg.setAttribute('stroke-linecap', 'round')
  svg.setAttribute('stroke-linejoin', 'round')

  const rect = document.createElementNS('http://www.w3.org/2000/svg', 'rect')
  rect.setAttribute('x', '3')
  rect.setAttribute('y', '4')
  rect.setAttribute('width', '18')
  rect.setAttribute('height', '18')
  rect.setAttribute('rx', '2')
  svg.appendChild(rect)

  const line1 = document.createElementNS('http://www.w3.org/2000/svg', 'line')
  line1.setAttribute('x1', '16')
  line1.setAttribute('y1', '2')
  line1.setAttribute('x2', '16')
  line1.setAttribute('y2', '6')
  svg.appendChild(line1)

  const line2 = document.createElementNS('http://www.w3.org/2000/svg', 'line')
  line2.setAttribute('x1', '8')
  line2.setAttribute('y1', '2')
  line2.setAttribute('x2', '8')
  line2.setAttribute('y2', '6')
  svg.appendChild(line2)

  const line3 = document.createElementNS('http://www.w3.org/2000/svg', 'line')
  line3.setAttribute('x1', '3')
  line3.setAttribute('y1', '10')
  line3.setAttribute('x2', '21')
  line3.setAttribute('y2', '10')
  svg.appendChild(line3)

  return svg
}

export class UmDatePicker extends HTMLElement {
  static observedAttributes = [
    'variant', 'color', 'size', 'radius', 'label-placement',
    'name', 'value', 'default-value', 'placeholder', 'label',
    'description', 'error-message', 'min', 'max',
    'disabled', 'required', 'clearable', 'full-width',
  ]

  private _wrapperEl: HTMLElement | null = null
  private _popoverEl: HTMLElement | null = null
  private _hiddenInput: HTMLInputElement | null = null
  private _displayInput: HTMLInputElement | null = null
  private _id: string
  private _isOpen = false
  private _selectedValue = ''
  private _displayedMonth: Date = getMonthStart(new Date())

  constructor() {
    super()
    this._id = `um-date-picker-${datePickerCounter++}`
  }

  connectedCallback() {
    this._render()
  }

  attributeChangedCallback(name: string, _oldValue: string | null, newValue: string | null) {
    if (!this.isConnected) return

    if (name === 'value') {
      this._selectedValue = newValue ?? ''
      const parsed = parseDateValue(this._selectedValue)
      if (parsed) {
        this._displayedMonth = getMonthStart(parsed)
      }
      this._updateDisplay()
      if (this._isOpen) this._renderCalendar()
      return
    }

    this._render()
  }

  private _updateDisplay() {
    if (!this._wrapperEl || !this._displayInput || !this._hiddenInput) return

    this._hiddenInput.value = this._selectedValue

    if (this._selectedValue) {
      this._displayInput.value = this._selectedValue
      this._wrapperEl.dataset.hasValue = 'true'
    } else {
      this._displayInput.value = ''
      delete this._wrapperEl.dataset.hasValue
    }
  }

  private _open() {
    if (this._isOpen) return
    this._isOpen = true
    if (this._wrapperEl) this._wrapperEl.dataset.open = 'true'
    if (this._popoverEl) {
      try { this._popoverEl.showPopover() } catch {}
    }
    this._renderCalendar()
  }

  private _close() {
    if (!this._isOpen) return
    this._isOpen = false
    if (this._wrapperEl) delete this._wrapperEl.dataset.open
    if (this._popoverEl) {
      try { this._popoverEl.hidePopover() } catch {}
    }
  }

  private _selectDate(date: Date) {
    const nextValue = formatDateValue(date)
    this._selectedValue = nextValue
    this._displayedMonth = getMonthStart(date)
    this._updateDisplay()
    this._close()

    this.dispatchEvent(new CustomEvent('um-value-change', {
      detail: { value: nextValue },
      bubbles: true,
      composed: true,
    }))
  }

  private _clear() {
    this._selectedValue = ''
    this._updateDisplay()
    this._close()

    this.dispatchEvent(new CustomEvent('um-value-change', {
      detail: { value: '' },
      bubbles: true,
      composed: true,
    }))
  }

  private _renderCalendar() {
    if (!this._popoverEl) return
    const calendarContent = this._popoverEl.querySelector('.date-picker-calendar-content')
    if (!calendarContent) return

    const selectedDate = parseDateValue(this._selectedValue)
    const minDate = parseDateValue(this.getAttribute('min'))
    const maxDate = parseDateValue(this.getAttribute('max'))
    const isDisabled = this.hasAttribute('disabled')

    // Clear existing content safely
    while (calendarContent.firstChild) {
      calendarContent.removeChild(calendarContent.firstChild)
    }

    // Header
    const header = document.createElement('div')
    header.className = 'date-picker-calendar-header'

    const title = document.createElement('div')
    title.className = 'date-picker-calendar-title'
    title.textContent = getMonthTitle(this._displayedMonth)
    header.appendChild(title)

    const nav = document.createElement('div')
    nav.className = 'date-picker-calendar-nav'

    const prevBtn = document.createElement('button')
    prevBtn.type = 'button'
    prevBtn.className = 'date-picker-calendar-nav-button'
    prevBtn.setAttribute('aria-label', 'Previous month')
    prevBtn.disabled = isDisabled
    prevBtn.textContent = '\u2039'
    prevBtn.addEventListener('click', () => {
      this._displayedMonth = addMonths(this._displayedMonth, -1)
      this._renderCalendar()
    })
    nav.appendChild(prevBtn)

    const nextBtn = document.createElement('button')
    nextBtn.type = 'button'
    nextBtn.className = 'date-picker-calendar-nav-button'
    nextBtn.setAttribute('aria-label', 'Next month')
    nextBtn.disabled = isDisabled
    nextBtn.textContent = '\u203A'
    nextBtn.addEventListener('click', () => {
      this._displayedMonth = addMonths(this._displayedMonth, 1)
      this._renderCalendar()
    })
    nav.appendChild(nextBtn)

    header.appendChild(nav)
    calendarContent.appendChild(header)

    // Grid
    const grid = document.createElement('div')
    grid.className = 'date-picker-calendar-grid'

    const weekdayLabels = getWeekdayLabels()
    for (const wd of weekdayLabels) {
      const wdEl = document.createElement('div')
      wdEl.className = 'date-picker-calendar-weekday'
      wdEl.textContent = wd
      grid.appendChild(wdEl)
    }

    const days = getCalendarDays(this._displayedMonth, selectedDate, minDate, maxDate)
    for (const day of days) {
      const dayBtn = document.createElement('button')
      dayBtn.type = 'button'
      dayBtn.className = 'date-picker-calendar-day'
      dayBtn.textContent = day.label
      if (day.selected) dayBtn.dataset.selected = 'true'
      if (day.today) dayBtn.dataset.today = 'true'
      if (day.outside) dayBtn.dataset.outside = 'true'
      if (day.disabled) {
        dayBtn.dataset.disabled = 'true'
        dayBtn.disabled = true
      }
      dayBtn.setAttribute('aria-label', formatDateValue(day.date))
      dayBtn.addEventListener('click', () => {
        this._selectDate(day.date)
      })
      grid.appendChild(dayBtn)
    }

    calendarContent.appendChild(grid)
  }

  private _render() {
    const variant = this.getAttribute('variant')
    const color = this.getAttribute('color')
    const size = this.getAttribute('size')
    const radius = this.getAttribute('radius')
    const labelPlacement = this.getAttribute('label-placement') || 'outside'
    const name = this.getAttribute('name')
    const value = this.getAttribute('value') || ''
    const defaultValue = this.getAttribute('default-value') || ''
    const placeholder = this.getAttribute('placeholder') || 'YYYY-MM-DD'
    const label = this.getAttribute('label')
    const description = this.getAttribute('description')
    const errorMessage = this.getAttribute('error-message')
    const isDisabled = this.hasAttribute('disabled')
    const isRequired = this.hasAttribute('required')
    const clearableAttr = this.getAttribute('clearable')
    const isClearable = clearableAttr === '' || clearableAttr === 'true'
    const fullWidthAttr = this.getAttribute('full-width')
    const isFullWidth = fullWidthAttr === '' || fullWidthAttr === 'true'
    const isInvalid = errorMessage != null && errorMessage !== ''

    // Initialize selected value
    if (!this._selectedValue) {
      this._selectedValue = value || defaultValue
      const parsed = parseDateValue(this._selectedValue)
      if (parsed) {
        this._displayedMonth = getMonthStart(parsed)
      }
    }

    const popoverId = `${this._id}-popover`
    const anchorName = `--date-picker-anchor-${this._id}`

    // Wrapper
    const wrapper = document.createElement('div')
    wrapper.className = 'date-picker-wrapper'
    if (variant) wrapper.dataset.variant = variant
    if (color) wrapper.dataset.color = color
    if (size) wrapper.dataset.size = size
    if (radius) wrapper.dataset.radius = radius
    wrapper.dataset.labelPlacement = labelPlacement
    if (isDisabled) wrapper.dataset.disabled = 'true'
    if (isRequired) wrapper.dataset.required = 'true'
    if (isInvalid) wrapper.dataset.invalid = 'true'
    if (this._selectedValue) wrapper.dataset.hasValue = 'true'
    if (isFullWidth) wrapper.dataset.fullWidth = 'true'
    this._wrapperEl = wrapper

    // Label
    const isInside = labelPlacement === 'inside'
    let labelEl: HTMLLabelElement | null = null
    if (label) {
      labelEl = document.createElement('label')
      labelEl.className = 'date-picker-label'
      labelEl.textContent = label
    }
    if (labelEl && !isInside) wrapper.appendChild(labelEl)

    // Main wrapper
    const mainWrapper = document.createElement('div')
    mainWrapper.className = 'date-picker-main-wrapper'

    // Field wrapper
    const fieldWrapper = document.createElement('div')
    fieldWrapper.className = 'date-picker-field-wrapper'
    fieldWrapper.style.cssText = `anchor-name: ${anchorName}`

    if (labelEl && isInside) fieldWrapper.appendChild(labelEl)

    // Field inner
    const field = document.createElement('div')
    field.className = 'date-picker-field'

    // Hidden input
    const hiddenInput = document.createElement('input')
    hiddenInput.type = 'hidden'
    if (name) hiddenInput.name = name
    hiddenInput.value = this._selectedValue
    this._hiddenInput = hiddenInput
    field.appendChild(hiddenInput)

    // Display input
    const displayInput = document.createElement('input')
    displayInput.className = 'date-picker-input'
    displayInput.type = 'text'
    displayInput.value = this._selectedValue
    displayInput.placeholder = placeholder
    displayInput.disabled = isDisabled
    displayInput.readOnly = true
    if (isRequired) displayInput.required = true
    displayInput.autocomplete = 'off'
    if (isInvalid) displayInput.setAttribute('aria-invalid', 'true')
    this._displayInput = displayInput

    displayInput.addEventListener('click', () => {
      if (isDisabled) return
      if (this._isOpen) this._close()
      else this._open()
    })

    field.appendChild(displayInput)

    // Clear button
    if (isClearable && !isDisabled) {
      const clearSlot = document.createElement('span')
      clearSlot.dataset.slot = 'clearButton'

      const clearBtn = document.createElement('button')
      clearBtn.type = 'button'
      clearBtn.className = 'date-picker-clear-btn'
      clearBtn.setAttribute('aria-label', 'Clear date')
      clearBtn.tabIndex = -1
      clearBtn.appendChild(createXIcon())

      clearBtn.addEventListener('mousedown', (e) => {
        e.preventDefault()
        e.stopPropagation()
      })
      clearBtn.addEventListener('click', (e) => {
        e.stopPropagation()
        this._clear()
      })

      clearSlot.appendChild(clearBtn)
      field.appendChild(clearSlot)
    }

    // Calendar button
    const selectorBtn = document.createElement('button')
    selectorBtn.type = 'button'
    selectorBtn.className = 'date-picker-selector-button'
    selectorBtn.setAttribute('aria-label', 'Open calendar')
    selectorBtn.setAttribute('aria-controls', popoverId)
    selectorBtn.setAttribute('aria-haspopup', 'dialog')
    selectorBtn.tabIndex = -1
    selectorBtn.disabled = isDisabled
    selectorBtn.appendChild(createCalendarIcon())
    selectorBtn.addEventListener('click', () => {
      if (isDisabled) return
      if (this._isOpen) this._close()
      else this._open()
    })
    field.appendChild(selectorBtn)

    fieldWrapper.appendChild(field)
    mainWrapper.appendChild(fieldWrapper)

    // Popover
    const popover = document.createElement('div')
    popover.id = popoverId
    popover.className = 'date-picker-popover'
    popover.setAttribute('popover', 'manual')
    popover.setAttribute('role', 'dialog')
    popover.style.cssText = `position-anchor: ${anchorName}`
    this._popoverEl = popover

    const calendar = document.createElement('div')
    calendar.className = 'date-picker-calendar'
    const calendarContent = document.createElement('div')
    calendarContent.className = 'date-picker-calendar-content'
    calendar.appendChild(calendarContent)
    popover.appendChild(calendar)
    mainWrapper.appendChild(popover)

    // Helper text
    if (errorMessage || description) {
      const helper = document.createElement('div')
      helper.className = 'date-picker-helper'
      if (errorMessage) {
        const errorEl = document.createElement('span')
        errorEl.className = 'date-picker-error'
        errorEl.textContent = errorMessage
        helper.appendChild(errorEl)
      } else if (description) {
        const descEl = document.createElement('span')
        descEl.className = 'date-picker-description'
        descEl.textContent = description
        helper.appendChild(descEl)
      }
      mainWrapper.appendChild(helper)
    }

    wrapper.appendChild(mainWrapper)

    // Close on outside focus
    wrapper.addEventListener('focusout', () => {
      requestAnimationFrame(() => {
        if (wrapper && !wrapper.contains(document.activeElement)) {
          this._close()
        }
      })
    })

    this.replaceChildren(wrapper)
  }
}
