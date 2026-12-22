export interface DatePickerDay {
  date: Date
  key: string
  label: string
  selected: boolean
  today: boolean
  outside: boolean
  disabled: boolean
}

function padDatePart(value: number): string {
  return String(value).padStart(2, '0')
}

export function formatDatePickerValue(date: Date): string {
  return `${date.getFullYear()}-${padDatePart(date.getMonth() + 1)}-${padDatePart(date.getDate())}`
}

export function parseDatePickerValue(value?: string): Date | undefined {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return undefined
  const year = Number(value.slice(0, 4))
  const month = Number(value.slice(5, 7))
  const day = Number(value.slice(8))
  const parsed = new Date(year, month - 1, day)
  return parsed.getFullYear() === year && parsed.getMonth() === month - 1 && parsed.getDate() === day
    ? parsed
    : undefined
}

export function getMonthStart(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), 1)
}

export function addDatePickerDays(date: Date, days: number): Date {
  const result = new Date(date)
  result.setDate(result.getDate() + days)
  return result
}

export function addDatePickerMonths(date: Date, months: number): Date {
  return new Date(date.getFullYear(), date.getMonth() + months, 1)
}

function isSameDay(a: Date, b: Date): boolean {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate()
}

function getFirstDayOfWeek(): number {
  try {
    const weekInfo = (new Intl.Locale('en') as Intl.Locale & { weekInfo?: { firstDay?: number } }).weekInfo
    const first = weekInfo?.firstDay ?? 1
    return first === 7 ? 0 : first
  } catch {
    return 1
  }
}

export function getDatePickerWeekdayLabels(): string[] {
  const formatter = new Intl.DateTimeFormat('en', { weekday: 'short' })
  const first = getFirstDayOfWeek()
  const base = new Date(2024, 0, 7)
  return Array.from({ length: 7 }, (_, i) => formatter.format(addDatePickerDays(base, (first + i) % 7)))
}

export function getDatePickerMonthTitle(date: Date): string {
  return new Intl.DateTimeFormat('en', { month: 'long', year: 'numeric' }).format(date)
}

export function getDatePickerDays(
  month: Date,
  selected: Date | undefined,
  minDate: Date | undefined,
  maxDate: Date | undefined,
): DatePickerDay[] {
  const first = getFirstDayOfWeek()
  const monthStart = getMonthStart(month)
  const offset = (monthStart.getDay() - first + 7) % 7
  const daysInMonth = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate()
  const total = Math.ceil((offset + daysInMonth) / 7) * 7
  const start = addDatePickerDays(monthStart, -offset)
  const today = new Date()
  return Array.from({ length: total }, (_, i) => {
    const date = addDatePickerDays(start, i)
    return {
      date,
      key: formatDatePickerValue(date),
      label: String(date.getDate()),
      selected: selected ? isSameDay(date, selected) : false,
      today: isSameDay(date, today),
      outside: date.getMonth() !== month.getMonth(),
      disabled:
        (minDate ? date.getTime() < minDate.getTime() : false) ||
        (maxDate ? date.getTime() > maxDate.getTime() : false),
    }
  })
}
