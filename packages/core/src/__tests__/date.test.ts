import { describe, expect, it, vi } from 'vitest'
import { CalendarState } from '../calendar.js'
import { DateFieldState } from '../date-field.js'
import { dateValidation, parseDateValue } from '../date.js'

it('parses real ISO dates including early years and rejects impossible dates', () => {
  expect(parseDateValue('0099-02-28')?.toString()).toBe('0099-02-28')
  expect(parseDateValue('2024-02-29')?.toString()).toBe('2024-02-29')
  expect(parseDateValue('2023-02-29')).toBeUndefined()
  expect(parseDateValue('2026-13-01')).toBeUndefined()
  expect(parseDateValue('not a date')).toBeUndefined()
})

it('validates inclusive day bounds, time bounds, required and unavailable dates', () => {
  expect(dateValidation('2026-09-06T22:30', { max: '2026-09-06' })).toBe('')
  expect(dateValidation('2026-09-06T22:30', { max: '2026-09-06T21:00' })).toContain('on or before')
  expect(dateValidation('', { required: true })).toContain('select a date')
  expect(dateValidation('', { required: true, readOnly: true })).toBe('')
  expect(dateValidation('2026-09-06', { unavailableDates: ['2026-09-06'] })).toContain('unavailable')
})

describe('CalendarState', () => {
  it('uses locale week starts and one focused cell across multiple months', () => {
    const state = new CalendarState({ defaultValue: '2026-09-15', locale: 'en-US', visibleMonths: 2 })
    expect(state.months[0]!.weekdays[0]!.long).toBe('Sunday')
    expect(state.months.flatMap(month => month.weeks.flat()).filter(day => day.focused)).toHaveLength(1)
    expect(state.months[1]!.title).toBe('October 2026')
    state.sync({ locale: 'uk-UA', visibleMonths: 2 })
    expect(state.months[0]!.weekdays[0]!.long).toBe('понеділок')
    expect(state.value).toBe('2026-09-15')
  })

  it('clamps page navigation to valid leap days and handles week and RTL keys', () => {
    const state = new CalendarState({ defaultValue: '2024-03-31', locale: 'en-US' })
    expect(state.key('PageUp')).toBe(true)
    expect(state.focusedValue).toBe('2024-02-29')
    state.key('PageUp', true)
    expect(state.focusedValue).toBe('2023-02-28')
    state.key('Home')
    expect(state.focusedValue).toBe('2023-02-26')
    state.key('End')
    expect(state.focusedValue).toBe('2023-03-04')
    state.key('ArrowRight', false, true)
    expect(state.focusedValue).toBe('2023-03-03')
    expect(state.value).toBe('2024-03-31')
  })

  it('enforces bounds and unavailable dates while preserving controlled selection', () => {
    const options = { value: '2026-09-15', min: '2026-09-10', max: '2026-09-20', unavailableDates: ['2026-09-16'] }
    const state = new CalendarState(options)
    expect(state.previousDisabled).toBe(true)
    expect(state.nextDisabled).toBe(true)
    expect(state.select('2026-09-16')).toBeUndefined()
    expect(state.select('2026-09-21')).toBeUndefined()
    expect(state.select('2026-09-17')).toBe('2026-09-17')
    expect(state.value).toBe('2026-09-15')
    state.sync({ ...options, value: '2026-09-17' })
    expect(state.value).toBe('2026-09-17')
    state.key('PageDown')
    expect(state.focusedValue).toBe('2026-09-20')
  })

  it('reads bounds once per month grid and honors updates without stale constraints', () => {
    let minReads = 0, maxReads = 0
    let min = '2026-09-10', max = '2026-10-20'
    const options = {
      defaultValue: '2026-09-15', locale: 'en-US', visibleMonths: 2, fixedWeeks: true,
      get min() { minReads++; return min },
      get max() { maxReads++; return max },
    }
    const state = new CalendarState(options)
    minReads = 0; maxReads = 0
    const cells = state.months.flatMap(month => month.weeks.flat())
    expect(cells).toHaveLength(84)
    expect(minReads).toBe(1)
    expect(maxReads).toBe(1)
    for (const cell of cells) expect(cell.disabled).toBe(cell.value < min || cell.value > max)
    min = '2026-09-12'; max = '2026-10-18'
    state.sync(options)
    for (const cell of state.months.flatMap(month => month.weeks.flat())) {
      expect(cell.disabled).toBe(cell.value < min || cell.value > max)
    }
    state.sync({ ...options, min: 'invalid', max: undefined, locale: 'th-TH-u-ca-buddhist' })
    expect(state.year).toBe(2569)
    expect(state.months.flatMap(month => month.weeks.flat()).every(cell => !cell.disabled)).toBe(true)
  })

  it('renders non-Gregorian calendar years while emitting ISO Gregorian dates', () => {
    const state = new CalendarState({ defaultValue: '2026-09-15', locale: 'th-TH-u-ca-buddhist' })
    expect(state.year).toBe(2569)
    expect(state.months[0]!.title).toContain('2569')
    state.key('ArrowRight')
    expect(state.select(state.focusedValue)).toBe('2026-09-16')
    state.setMonthYear(2, 2567)
    expect(state.focusedValue).toBe('2024-02-16')
  })
})

describe('DateFieldState', () => {
  it('reuses locale number formatters and labels across segment renders and input', () => {
    const state = new DateFieldState({ defaultValue: '2026-09-15T15:45', locale: 'ar-EG', hourCycle: 12 })
    const numbers = vi.spyOn(Intl, 'NumberFormat')
    const labels = vi.spyOn(Intl, 'DisplayNames')
    try {
      state.segments
      state.input('day', '١٦')
      numbers.mockClear()
      labels.mockClear()

      expect(state.segments.find(segment => segment.type === 'day')?.text).toBe('١٦')
      expect(state.input('day', '١٧').value).toBe('2026-09-17T15:45:00')
      expect(state.segments.find(segment => segment.type === 'day')?.text).toBe('١٧')
      expect(numbers).not.toHaveBeenCalled()
      expect(labels).not.toHaveBeenCalled()
    } finally {
      numbers.mockRestore()
      labels.mockRestore()
    }
  })

  it('refreshes locale formatting and digit parsing when the owner changes locale', () => {
    const state = new DateFieldState({ defaultValue: '2026-09-15', locale: 'en-US' })
    expect(state.segments.find(segment => segment.type === 'day')?.text).toBe('15')
    state.sync({ locale: 'ar-EG' })
    expect(state.segments.find(segment => segment.type === 'day')?.text).toBe('١٥')
    expect(state.input('day', '١٦').value).toBe('2026-09-16')
    state.sync({ locale: 'uk-UA' })
    expect(state.segments.find(segment => segment.type === 'day')?.text).toBe('16')
    expect(state.segments.find(segment => segment.type === 'day')?.label).toBe('день')
    expect(state.input('day', '١٧').value).toBeUndefined()
    expect(state.serializedValue).toBe('')
    expect(state.input('day', '17').value).toBe('2026-09-17')
  })

  it('normalizes repeated digit input without formatting ten digits again', () => {
    const state = new DateFieldState({ defaultValue: '2026-09-15', locale: 'ar-EG' })
    state.input('day', '١٦')
    // Intl exposes format as an accessor even though TypeScript models it as a method.
    const prototype = Intl.NumberFormat.prototype as unknown as { readonly format: unknown }
    const format = vi.spyOn(prototype, 'format', 'get')
    try {
      expect(state.input('day', '١٧').value).toBe('2026-09-17')
      expect(format).not.toHaveBeenCalled()
    } finally {
      format.mockRestore()
    }
  })

  it('refreshes numbering-system extensions and hour-cycle metadata independently', () => {
    const state = new DateFieldState({ defaultValue: '2026-09-15T15:45', locale: 'en-US-u-nu-arab', hourCycle: 12 })
    expect(state.segments.find(segment => segment.type === 'hour')).toMatchObject({ text: '٠٣', min: 1, max: 12 })
    expect(state.segments.some(segment => segment.type === 'dayPeriod')).toBe(true)
    state.sync({ locale: 'en-US-u-nu-latn', hourCycle: 24 })
    expect(state.segments.find(segment => segment.type === 'hour')).toMatchObject({ text: '15', min: 0, max: 23 })
    expect(state.segments.some(segment => segment.type === 'dayPeriod')).toBe(false)
    expect(state.input('day', '١٦').value).toBeUndefined()
    expect(state.input('day', '16').value).toBe('2026-09-16T15:45:00')
  })

  it('holds incomplete input until all date segments are entered in locale order', () => {
    const state = new DateFieldState({ locale: 'en-US', placeholderValue: '2024-01-01' })
    expect(state.segments.filter(segment => segment.editable).map(segment => segment.type)).toEqual(['month', 'day', 'year'])
    expect(state.input('month', '02').value).toBeUndefined()
    expect(state.input('day', '29').value).toBeUndefined()
    expect(state.validationMessage).toBe('Complete the date.')
    for (const partial of ['2', '20', '202']) state.input('year', partial)
    expect(state.input('year', '2024').value).toBe('2024-02-29')
    expect(state.value).toBe('2024-02-29')
    expect(state.validationMessage).toBe('')
    state.input('year', '2023')
    expect(state.value).toBe('2023-02-28')
  })

  it('keeps invalid drafts from changing the accepted date and restores reset defaults', () => {
    const state = new DateFieldState({ defaultValue: '2026-09-15', locale: 'en-US' })
    expect(state.input('month', '99').value).toBeUndefined()
    expect(state.value).toBe('2026-09-15')
    expect(state.validationMessage).toBe('Enter a valid date.')
    state.reset()
    expect(state.validationMessage).toBe('')
    expect(state.segments.find(segment => segment.type === 'month')?.value).toBe(9)
    expect(state.clear()).toBe('')
    expect(state.value).toBe('')
  })

  it('retains controlled values until accepted while allowing incomplete editing', () => {
    const options = { value: '2026-09-15', locale: 'en-US' }
    const state = new DateFieldState(options)
    expect(state.step('day', 1)).toBe('2026-09-16')
    state.sync(options)
    expect(state.value).toBe('2026-09-15')
    expect(state.segments.find(segment => segment.type === 'day')?.value).toBe(15)
    state.input('year', '')
    state.sync(options)
    expect(state.incomplete).toBe(true)
    expect(state.input('year', '2027').value).toBe('2027-09-15')
    state.sync({ ...options, value: '2027-09-15' })
    expect(state.value).toBe('2027-09-15')
  })

  it('preserves time and zones during date selection and supports 12-hour segments', () => {
    const state = new DateFieldState({ defaultValue: '2026-09-15T15:45[Europe/Kyiv]', locale: 'en-US', hourCycle: 12 })
    expect(state.segments.find(segment => segment.type === 'hour')?.value).toBe(3)
    expect(state.segments.find(segment => segment.type === 'dayPeriod')?.text).toBe('PM')
    expect(state.setDate('2026-12-15')).toBe('2026-12-15T15:45:00+02:00[Europe/Kyiv]')
    expect(state.input('hour', '12').value).toBe('2026-12-15T12:45:00+02:00[Europe/Kyiv]')
    expect(state.input('dayPeriod', 'AM').value).toBe('2026-12-15T00:45:00+02:00[Europe/Kyiv]')
    expect(state.input('hour', '13').value).toBeUndefined()
    expect(state.validationMessage).toBe('Enter a valid date.')
    state.clear()
    expect(state.granularity).toBe('minute')
  })

  it('accepts localized numerals and preserves readonly and disabled values', () => {
    const state = new DateFieldState({ defaultValue: '2026-09-15', locale: 'ar-EG' })
    expect(state.input('day', '١٦').value).toBe('2026-09-16')
    state.sync({ locale: 'ar-EG', readOnly: true })
    expect(state.clear()).toBeUndefined()
    expect(state.step('month', 1)).toBeUndefined()
    expect(state.value).toBe('2026-09-16')
    state.sync({ disabled: true })
    expect(state.setDate('2026-01-01')).toBeUndefined()
  })

  it('does not serialize the previous value after nonnumeric or invalid period entry', () => {
    const state = new DateFieldState({ defaultValue: '2026-09-15T15:45', locale: 'en-US', hourCycle: 12 })
    state.input('day', 'xx')
    expect(state.serializedValue).toBe('')
    expect(state.validationMessage).toBe('Complete the date.')
    state.input('day', '17')
    expect(state.serializedValue).toBe('2026-09-17T15:45:00')
    state.input('dayPeriod', 'invalid')
    expect(state.serializedValue).toBe('')
    expect(state.validationMessage).toBe('Complete the date.')
  })
})
