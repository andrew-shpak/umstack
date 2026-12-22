import {
  createCalendar, DateFormatter, getLocalTimeZone, parseDate, parseDateTime,
  parseZonedDateTime, toCalendar, toCalendarDate, today,
} from '@internationalized/date'
import type { CalendarDate, CalendarIdentifier, DateValue } from '@internationalized/date'

export type { CalendarIdentifier, DateValue, DayOfWeek } from '@internationalized/date'

export interface DateConstraints {
  min?: string
  max?: string
  required?: boolean
  disabled?: boolean
  readOnly?: boolean
  unavailableDates?: readonly string[]
  isDateUnavailable?: (value: string) => boolean
}

/** ISO dates, local date-times, and date-times with an explicit IANA zone. */
export function parseDateValue(value?: string | null): DateValue | undefined {
  if (!value) return
  try {
    if (value.includes('[')) return parseZonedDateTime(value)
    if (value.includes('T')) return parseDateTime(value)
    return parseDate(value)
  } catch { return }
}

export function dateLocale(locale?: string) { return locale || new Intl.DateTimeFormat().resolvedOptions().locale }
export function dateCalendar(locale?: string, calendar?: CalendarIdentifier) {
  const identifier = calendar ?? new DateFormatter(dateLocale(locale)).resolvedOptions().calendar as CalendarIdentifier
  return createCalendar(identifier)
}
export function calendarDate(value?: string | null, locale?: string, calendar?: CalendarIdentifier): CalendarDate | undefined {
  const date = parseDateValue(value)
  return date ? toCalendar(toCalendarDate(date), dateCalendar(locale, calendar)) : undefined
}
export function currentDate(locale?: string, calendar?: CalendarIdentifier): CalendarDate {
  return toCalendar(today(getLocalTimeZone()), dateCalendar(locale, calendar))
}
export function formatCalendarDate(date: CalendarDate, locale: string, options: Intl.DateTimeFormatOptions): string {
  return new DateFormatter(locale, { ...options, calendar: date.calendar.identifier, timeZone: 'UTC' }).format(date.toDate('UTC'))
}
export function dateValidation(value: string, options: DateConstraints): string {
  if (options.disabled || options.readOnly) return ''
  if (!value) return options.required ? 'Please select a date.' : ''
  const parsed = parseDateValue(value)
  if (!parsed) return 'Enter a valid date.'
  const min = parseDateValue(options.min)
  const max = parseDateValue(options.max)
  if (min && ('hour' in min ? parsed.compare(min) : toCalendarDate(parsed).compare(min)) < 0) return `Date must be on or after ${options.min}.`
  if (max && ('hour' in max ? parsed.compare(max) : toCalendarDate(parsed).compare(max)) > 0) return `Date must be on or before ${options.max}.`
  const day = toCalendarDate(parsed).toString()
  if (options.unavailableDates?.includes(day) || options.isDateUnavailable?.(day)) return 'This date is unavailable.'
  return ''
}
