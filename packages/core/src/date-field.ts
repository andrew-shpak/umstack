import { DateFormatter, toCalendar, toCalendarDateTime, toZoned } from '@internationalized/date'
import type { DateValue, CalendarIdentifier } from '@internationalized/date'
import { currentDate, dateCalendar, dateLocale, dateValidation, parseDateValue } from './date.js'
import type { DateConstraints } from './date.js'

export type DateGranularity = 'day' | 'hour' | 'minute' | 'second'
export type DateSegmentType = 'year' | 'month' | 'day' | 'hour' | 'minute' | 'second' | 'dayPeriod'
export interface DateFieldOptions extends DateConstraints {
  value?: string
  defaultValue?: string
  placeholderValue?: string
  locale?: string
  calendar?: CalendarIdentifier
  granularity?: DateGranularity
  hourCycle?: 12 | 24
  timeZone?: string
  hideTimeZone?: boolean
}
export interface DateSegment {
  type: string
  text: string
  editable: boolean
  label?: string
  value?: number
  min?: number
  max?: number
  placeholder?: string
  valueText?: string
}
const numericParts = ['year', 'month', 'day', 'hour', 'minute', 'second'] as const
interface LocaleFormatting {
  locale: string
  integer: Intl.NumberFormat
  padded: Intl.NumberFormat
  labels: Intl.DisplayNames
  digits?: readonly string[]
}

/** Locale-ordered segmented entry with a draft for incomplete user input. */
export class DateFieldState {
  private options: DateFieldOptions
  private internalValue: string
  private lastRawValue: string
  private base: DateValue
  private parts = new Map<DateSegmentType, number>()
  private pendingControlledCommit = false
  private invalidHour = false
  private inferredGranularity: DateGranularity = 'day'
  private localeFormatting?: LocaleFormatting
  constructor(options: DateFieldOptions = {}) {
    this.options = options
    this.internalValue = options.defaultValue ?? ''
    this.lastRawValue = this.rawValue
    if (parseDateValue(this.rawValue) && 'hour' in parseDateValue(this.rawValue)!) this.inferredGranularity = 'minute'
    this.base = this.template(this.rawValue)
    this.populate(!!parseDateValue(this.rawValue))
  }
  private get rawValue() { return this.options.value ?? this.internalValue }
  get value() { return parseDateValue(this.rawValue) ? this.template(this.rawValue).toString() : this.rawValue }
  get serializedValue() { return this.candidate() ? this.value : '' }
  get locale() { return dateLocale(this.options.locale) }
  get granularity(): DateGranularity { return this.options.granularity ?? this.inferredGranularity }
  get empty() { return !this.parts.size }
  get incomplete() { return !this.empty && this.requiredParts.some(type => this.parts.get(type) === undefined) }
  get validationMessage() {
    if (this.options.disabled || this.options.readOnly) return ''
    if (this.rawValue && !parseDateValue(this.rawValue)) return 'Enter a valid date.'
    if (this.incomplete) return 'Complete the date.'
    if (!this.empty && !this.candidate()) return 'Enter a valid date.'
    return dateValidation(this.empty ? '' : this.value, this.options)
  }
  sync(options: DateFieldOptions) {
    const previous = this.options
    this.options = options
    if (parseDateValue(this.rawValue) && 'hour' in parseDateValue(this.rawValue)!) this.inferredGranularity = 'minute'
    if (this.rawValue !== this.lastRawValue || this.pendingControlledCommit || previous.locale !== options.locale || previous.calendar !== options.calendar || previous.granularity !== options.granularity || previous.timeZone !== options.timeZone || previous.hourCycle !== options.hourCycle) {
      this.base = this.template(this.rawValue)
      this.populate(!!parseDateValue(this.rawValue))
    }
    this.pendingControlledCommit = false
    this.lastRawValue = this.rawValue
  }
  setValue(value: string) {
    this.internalValue = value
    this.base = this.template(value)
    this.populate(!!parseDateValue(value))
    if (this.options.value !== undefined) this.pendingControlledCommit = true
    return parseDateValue(value) ? this.base.toString() : value
  }
  reset() { this.setValue(this.options.value ?? this.options.defaultValue ?? ''); this.pendingControlledCommit = false }
  clear(): string | undefined {
    if (this.options.disabled || this.options.readOnly) return
    this.parts.clear()
    if (this.options.value === undefined) this.internalValue = ''
    else this.pendingControlledCommit = true
    return ''
  }
  setDate(value: string): string | undefined {
    if (this.options.disabled || this.options.readOnly) return
    const selected = parseDateValue(value)
    if (!selected) return
    const converted = toCalendar(selected, this.base.calendar)
    this.base = this.base.set({ era: converted.era, year: converted.year, month: converted.month, day: converted.day })
    this.populate(true)
    return this.commit()
  }
  input(type: DateSegmentType, text: string): { value?: string; advance: boolean } {
    if (this.options.disabled || this.options.readOnly) return { advance: false }
    if (type === 'dayPeriod') {
      const normalized = text.trim().toLocaleLowerCase(this.locale)
      const periods = this.periodNames()
      const period = periods.findIndex(name => name.toLocaleLowerCase(this.locale).startsWith(normalized))
      if (!normalized) this.parts.delete('hour')
      else if (period >= 0) this.parts.set('hour', (this.parts.get('hour') ?? 0) % 12 + period * 12)
      else { this.parts.delete('hour'); return { advance: false } }
      return { value: this.commit(), advance: period >= 0 }
    }
    const parsed = this.parseDigits(text)
    if (parsed === undefined && text.trim()) { this.parts.delete(type); return { advance: false } }
    if (type === 'hour') this.invalidHour = this.hour12 && parsed !== undefined && (parsed < 1 || parsed > 12)
    if (parsed === undefined) this.parts.delete(type)
    else {
      // The displayed 12-hour number and the stored 24-hour number differ.
      if (type === 'hour' && this.hour12 && parsed >= 1 && parsed <= 12) this.parts.set(type, parsed % 12 + ((this.parts.get(type) ?? this.time('hour')) >= 12 ? 12 : 0))
      else this.parts.set(type, parsed)
    }
    const { max } = this.range(type)
    const digits = type === 'year' ? String(max).length : 2
    const advance = parsed !== undefined && parsed > 0 && parsed <= max && (text.length >= digits || parsed * 10 > max)
    if (advance && (type === 'month' || type === 'year')) this.constrainDay()
    return { value: this.commit(), advance }
  }
  step(type: DateSegmentType, amount: number): string | undefined {
    if (this.options.disabled || this.options.readOnly) return
    if (type === 'hour') this.invalidHour = false
    if (type === 'dayPeriod') {
      const hour = this.parts.get('hour') ?? this.time('hour')
      this.parts.set('hour', (hour + 12) % 24)
    } else {
      const { min, max } = this.range(type, true)
      const current = this.parts.get(type)
      const baseline = type in this.base ? Number(this.base[type as keyof DateValue]) : 0
      this.parts.set(type, current === undefined ? Math.min(max, Math.max(min, baseline)) : min + ((current - min + amount) % (max - min + 1) + max - min + 1) % (max - min + 1))
    }
    if (type === 'month' || type === 'year') this.constrainDay()
    return this.commit()
  }
  edge(type: DateSegmentType, end: boolean): string | undefined {
    if (this.options.disabled || this.options.readOnly) return
    if (type === 'hour') this.invalidHour = false
    const { min, max } = this.range(type, true)
    if (type === 'dayPeriod') this.parts.set('hour', (this.parts.get('hour') ?? 0) % 12 + (end ? 12 : 0))
    else this.parts.set(type, end ? max : min)
    if (type === 'year' || type === 'month') this.constrainDay()
    return this.commit()
  }
  get segments(): DateSegment[] {
    const candidate = this.candidate() ?? this.base
    const formatter = this.formatter()
    const { integer, padded, labels } = this.getLocaleFormatting()
    const hour12 = formatter.resolvedOptions().hour12 ?? false
    const nativeDate = this.nativeDate(candidate)
    let periods: [am: string, pm: string] | undefined
    return formatter.formatToParts(nativeDate).map(part => {
      if (!numericParts.includes(part.type as typeof numericParts[number]) && part.type !== 'dayPeriod') return { type: part.type, text: part.value, editable: false }
      const type = part.type as DateSegmentType
      let value = this.parts.get(type === 'dayPeriod' ? 'hour' : type)
      if (type === 'dayPeriod' && value !== undefined) value = value >= 12 ? 1 : 0
      else if (type === 'hour' && hour12 && !this.invalidHour && value !== undefined) value = value % 12 || 12
      const placeholder = type === 'year' ? 'yyyy' : type === 'month' ? 'mm' : type === 'day' ? 'dd' : type === 'dayPeriod' ? 'aa' : type === 'hour' ? 'hh' : type === 'minute' ? 'mm' : 'ss'
      const text = value === undefined ? '' : type === 'dayPeriod' ? (periods ??= this.periodNames(formatter))[value ? 1 : 0] : type === 'year' ? integer.format(value) : padded.format(value)
      return { type, text, value, editable: true, placeholder, label: labels.of(type), valueText: value === undefined ? 'Empty' : type === 'month' ? new DateFormatter(this.locale, { month: 'long', calendar: candidate.calendar.identifier, timeZone: this.zone(candidate) }).format(nativeDate) : text, ...this.range(type, false, hour12) }
    })
  }
  private get requiredParts(): DateSegmentType[] {
    const fields: DateSegmentType[] = ['year', 'month', 'day']
    if (this.granularity !== 'day') fields.push('hour')
    if (this.granularity === 'minute' || this.granularity === 'second') fields.push('minute')
    if (this.granularity === 'second') fields.push('second')
    return fields
  }
  private template(value: string): DateValue {
    let result = parseDateValue(value) ?? parseDateValue(this.options.placeholderValue) ?? currentDate(this.locale, this.options.calendar)
    result = toCalendar(result, dateCalendar(this.locale, this.options.calendar))
    if (this.granularity !== 'day' && !('hour' in result)) result = toCalendarDateTime(result)
    if (this.options.timeZone && 'hour' in result) result = toZoned(result, this.options.timeZone)
    return result
  }
  private populate(filled: boolean) {
    this.parts.clear()
    this.invalidHour = false
    if (filled) for (const type of this.requiredParts) this.parts.set(type, type in this.base ? Number(this.base[type as keyof DateValue]) : 0)
  }
  private time(type: 'hour' | 'minute' | 'second') { return type in this.base ? Number(this.base[type as keyof DateValue]) : 0 }
  private candidate(): DateValue | undefined {
    if (this.invalidHour) return
    if (this.requiredParts.some(type => this.parts.get(type) === undefined)) return
    for (const type of this.requiredParts) {
      const value = this.parts.get(type)!
      const { min, max } = this.range(type, true)
      if (value < min || value > max) return
    }
    return this.base.set(Object.fromEntries(this.parts))
  }
  private range(type: DateSegmentType, stored = false, hour12?: boolean): { min: number; max: number } {
    if (type === 'hour') return !stored && (hour12 ?? this.hour12) ? { min: 1, max: 12 } : { min: 0, max: 23 }
    if (type === 'dayPeriod') return { min: 0, max: 1 }
    if (type === 'minute' || type === 'second') return { min: 0, max: 59 }
    const date = this.base.set({ year: this.parts.get('year') || this.base.year, month: this.parts.get('month') || this.base.month })
    if (type === 'year') return { min: 1, max: date.calendar.getYearsInEra(date) }
    if (type === 'month') return { min: 1, max: date.calendar.getMonthsInYear(date) }
    if (type === 'day') return { min: 1, max: date.calendar.getDaysInMonth(date) }
    return { min: 0, max: 59 }
  }
  private constrainDay() {
    const day = this.parts.get('day')
    if (day !== undefined) this.parts.set('day', Math.min(day, this.range('day').max))
  }
  private commit(): string | undefined {
    const candidate = this.candidate()
    if (!candidate) {
      if (this.empty) return this.clear()
      return
    }
    this.base = candidate
    const value = candidate.toString()
    if (this.options.value === undefined) this.internalValue = value
    else this.pendingControlledCommit = true
    return value
  }
  private zone(value: DateValue) { return 'timeZone' in value ? value.timeZone : 'UTC' }
  private nativeDate(value: DateValue) { return 'timeZone' in value ? value.toDate() : value.toDate('UTC') }
  private formatter() {
    const options: Intl.DateTimeFormatOptions = { year: 'numeric', month: '2-digit', day: '2-digit', calendar: this.base.calendar.identifier, timeZone: this.zone(this.base) }
    if (this.granularity !== 'day') { options.hour = '2-digit'; if (this.options.hourCycle) options.hourCycle = this.options.hourCycle === 12 ? 'h12' : 'h23' }
    if (this.granularity === 'minute' || this.granularity === 'second') options.minute = '2-digit'
    if (this.granularity === 'second') options.second = '2-digit'
    if ('timeZone' in this.base && !this.options.hideTimeZone) options.timeZoneName = 'short'
    return new DateFormatter(this.locale, options)
  }
  private get hour12() { return this.formatter().resolvedOptions().hour12 ?? false }
  private periodNames(formatter = this.formatter()): [am: string, pm: string] {
    const name = (hour: number, fallback: string) =>
      formatter.formatToParts(this.nativeDate(this.base.set({ hour }))).find(part => part.type === 'dayPeriod')?.value ?? fallback
    return [name(0, 'AM'), name(12, 'PM')]
  }
  private getLocaleFormatting(): LocaleFormatting {
    const locale = this.locale
    if (this.localeFormatting?.locale !== locale) {
      this.localeFormatting = {
        locale,
        integer: new Intl.NumberFormat(locale, { useGrouping: false }),
        padded: new Intl.NumberFormat(locale, { useGrouping: false, minimumIntegerDigits: 2 }),
        labels: new Intl.DisplayNames(locale, { type: 'dateTimeField' }),
      }
    }
    return this.localeFormatting
  }
  private parseDigits(text: string): number | undefined {
    const formatting = this.getLocaleFormatting()
    const digits = formatting.digits ??= Array.from({ length: 10 }, (_, digit) => formatting.integer.format(digit))
    let value = text.trim()
    for (const [digit, localized] of digits.entries()) value = value.replaceAll(localized, String(digit))
    return /^\d+$/.test(value) ? Number(value) : undefined
  }
}

export function dateSegmentKey(state: DateFieldState, type: DateSegmentType, key: string, rtl = false): { handled: boolean; value?: string; move?: number } {
  if (key === 'ArrowLeft') return { handled: true, move: rtl ? 1 : -1 }
  if (key === 'ArrowRight') return { handled: true, move: rtl ? -1 : 1 }
  if (key === 'ArrowUp') return { handled: true, value: state.step(type, 1) }
  if (key === 'ArrowDown') return { handled: true, value: state.step(type, -1) }
  if (key === 'Home' || key === 'End') return { handled: true, value: state.edge(type, key === 'End') }
  if (key === 'Backspace' || key === 'Delete') return { handled: true, value: state.input(type, '').value }
  return { handled: false }
}
