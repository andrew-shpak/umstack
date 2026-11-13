import { endOfMonth, endOfWeek, getWeeksInMonth, isSameMonth, startOfMonth, startOfWeek, toCalendar } from '@internationalized/date'
import type { CalendarDate, DayOfWeek, CalendarIdentifier } from '@internationalized/date'
import { calendarDate, currentDate, dateCalendar, dateLocale, formatCalendarDate } from './date.js'
import type { DateConstraints } from './date.js'

export interface CalendarOptions extends DateConstraints {
  value?: string
  defaultValue?: string
  focusedValue?: string
  defaultFocusedValue?: string
  locale?: string
  calendar?: CalendarIdentifier
  firstDayOfWeek?: DayOfWeek
  visibleMonths?: number
  fixedWeeks?: boolean
}
export interface CalendarCell {
  value: string
  text: string
  label: string
  selected: boolean
  today: boolean
  outside: boolean
  unavailable: boolean
  disabled: boolean
  focused: boolean
}
export interface CalendarMonth {
  value: string
  title: string
  weekdays: { short: string; long: string }[]
  weeks: CalendarCell[][]
}

export class CalendarState {
  private options: CalendarOptions
  private internalValue: string
  private lastValue: string
  private focusDate: CalendarDate
  private view: CalendarDate
  private unavailable = new Set<string>()
  constructor(options: CalendarOptions = {}) {
    this.options = options
    this.internalValue = options.defaultValue ?? ''
    this.lastValue = this.value
    this.focusDate = this.clamp(this.parse(options.focusedValue ?? options.defaultFocusedValue ?? this.value) ?? currentDate(options.locale, options.calendar))
    this.view = startOfMonth(this.focusDate)
    this.sync(options)
  }
  get value() { return this.options.value ?? this.internalValue }
  get locale() { return dateLocale(this.options.locale) }
  get focusedValue() { return this.focusDate.toString() }
  get month() { return this.view.month }
  get year() { return this.view.year }
  get monthsInYear() { return this.view.calendar.getMonthsInYear(this.view) }
  get yearsInEra() { return this.view.calendar.getYearsInEra(this.view) }
  get visibleMonths() { return Math.min(12, Math.max(1, Math.floor(this.options.visibleMonths || 1))) }
  get previousDisabled() {
    const min = this.parse(this.options.min)
    return !!this.options.disabled || !!min && endOfMonth(this.view.subtract({ months: 1 })).compare(min) < 0
  }
  get nextDisabled() {
    const max = this.parse(this.options.max)
    return !!this.options.disabled || !!max && this.view.add({ months: this.visibleMonths }).compare(max) > 0
  }
  sync(options: CalendarOptions) {
    const oldLocale = this.locale
    const oldCalendar = this.options.calendar
    this.options = options
    this.unavailable = new Set(options.unavailableDates)
    if (oldLocale !== this.locale || oldCalendar !== options.calendar) {
      const calendar = dateCalendar(this.locale, options.calendar)
      this.focusDate = toCalendar(this.focusDate, calendar)
      this.view = startOfMonth(toCalendar(this.view, calendar))
    }
    const controlledFocus = this.parse(options.focusedValue)
    if (controlledFocus) this.focusDate = this.clamp(controlledFocus)
    else if (this.value !== this.lastValue) this.focusDate = this.clamp(this.parse(this.value) ?? this.focusDate)
    else this.focusDate = this.clamp(this.focusDate)
    this.lastValue = this.value
    this.ensureVisible()
  }
  setValue(value: string) {
    this.internalValue = value
    const date = this.parse(value)
    if (date) this.focusDate = this.clamp(date)
    this.ensureVisible()
  }
  reset() { this.setValue(this.options.value ?? this.options.defaultValue ?? '') }
  focus(value: string) {
    const date = this.parse(value)
    if (!date) return
    this.focusDate = this.clamp(date)
    this.ensureVisible()
  }
  select(value: string): string | undefined {
    const date = this.parse(value)
    if (!date || this.options.disabled || this.options.readOnly || this.isDisabled(date) || this.isUnavailable(date.toString())) return
    this.focusDate = date
    if (this.options.value === undefined) this.internalValue = date.toString()
    this.ensureVisible()
    return date.toString()
  }
  page(direction: -1 | 1) {
    if (direction < 0 ? this.previousDisabled : this.nextDisabled) return
    this.view = startOfMonth(this.clamp(this.view.add({ months: direction * this.visibleMonths })))
    this.focusDate = this.clamp(this.view.set({ day: this.focusDate.day }))
  }
  setMonthYear(month: number, year: number) {
    if (this.options.disabled || !Number.isInteger(month) || !Number.isInteger(year)) return
    this.focusDate = this.clamp(this.focusDate.set({ year, month }))
    this.view = startOfMonth(this.focusDate)
  }
  monthLabel(month: number) { return formatCalendarDate(this.view.set({ month }), this.locale, { month: 'long' }) }
  key(key: string, shift = false, rtl = false): boolean {
    if (this.options.disabled) return false
    let date = this.focusDate
    if (key === 'ArrowLeft') date = date.add({ days: rtl ? 1 : -1 })
    else if (key === 'ArrowRight') date = date.add({ days: rtl ? -1 : 1 })
    else if (key === 'ArrowUp') date = date.subtract({ days: 7 })
    else if (key === 'ArrowDown') date = date.add({ days: 7 })
    else if (key === 'Home') date = startOfWeek(date, this.locale, this.options.firstDayOfWeek)
    else if (key === 'End') date = endOfWeek(date, this.locale, this.options.firstDayOfWeek)
    else if (key === 'PageUp') date = date.subtract(shift ? { years: 1 } : { months: 1 })
    else if (key === 'PageDown') date = date.add(shift ? { years: 1 } : { months: 1 })
    else return false
    this.focusDate = this.clamp(date)
    this.ensureVisible()
    return true
  }
  get months(): CalendarMonth[] {
    const locale = this.locale
    const today = currentDate(locale, this.options.calendar).toString()
    const selected = this.parse(this.value)?.toString()
    const focused = this.focusedValue
    const min = this.parse(this.options.min)
    const max = this.parse(this.options.max)
    const formatter = new Intl.NumberFormat(locale, { useGrouping: false })
    return Array.from({ length: this.visibleMonths }, (_, monthIndex) => {
      const month = this.view.add({ months: monthIndex })
      const first = startOfWeek(month, locale, this.options.firstDayOfWeek)
      const count = this.options.fixedWeeks ? 6 : getWeeksInMonth(month, locale, this.options.firstDayOfWeek)
      const weekdays = Array.from({ length: 7 }, (_, index) => {
        const date = first.add({ days: index })
        return { short: formatCalendarDate(date, locale, { weekday: 'short' }), long: formatCalendarDate(date, locale, { weekday: 'long' }) }
      })
      const weeks = Array.from({ length: count }, (_, week) => Array.from({ length: 7 }, (_, day): CalendarCell => {
        const date = first.add({ days: week * 7 + day })
        const value = date.toString()
        const outside = !isSameMonth(date, month)
        return {
          value, text: formatter.format(date.day), label: formatCalendarDate(date, locale, { dateStyle: 'full' }),
          selected: value === selected, today: value === today, outside,
          disabled: !!this.options.disabled || !!min && date.compare(min) < 0 || !!max && date.compare(max) > 0,
          unavailable: this.isUnavailable(value),
          focused: value === focused && !outside,
        }
      }))
      return { value: month.toString(), title: formatCalendarDate(month, locale, { month: 'long', year: 'numeric' }), weekdays, weeks }
    })
  }
  private parse(value?: string) { return calendarDate(value, this.locale, this.options.calendar) }
  private clamp(date: CalendarDate) {
    const min = this.parse(this.options.min)
    const max = this.parse(this.options.max)
    if (min && date.compare(min) < 0) return min
    if (max && date.compare(max) > 0) return max
    return date
  }
  private isDisabled(date: CalendarDate) {
    const min = this.parse(this.options.min)
    const max = this.parse(this.options.max)
    return !!min && date.compare(min) < 0 || !!max && date.compare(max) > 0
  }
  private isUnavailable(value: string) { return this.unavailable.has(value) || !!this.options.isDateUnavailable?.(value) }
  private ensureVisible() {
    if (this.focusDate.compare(this.view) < 0) this.view = startOfMonth(this.focusDate)
    else if (this.focusDate.compare(this.view.add({ months: this.visibleMonths })) >= 0) this.view = startOfMonth(this.focusDate.subtract({ months: this.visibleMonths - 1 }))
  }
}
