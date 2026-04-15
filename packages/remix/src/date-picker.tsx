import { on, ref } from '@remix-run/component'
import type { Handle, RemixNode } from '@remix-run/component'
import { cls, xIcon } from '@umstack/core'
import '@umstack/core/css/date-picker'
import type { InputVariant, SemanticColor, Size, Radius, LabelPlacement } from '@umstack/core'

export interface DatePickerSetup {
  variant?: InputVariant
  color?: SemanticColor
  size?: Size
  radius?: Radius
  labelPlacement?: LabelPlacement
  clearable?: boolean
  fullWidth?: boolean
}

export interface DatePickerProps {
  name?: string
  value?: string
  defaultValue?: string
  min?: string
  max?: string
  placeholder?: string
  label?: string
  description?: string
  errorMessage?: string
  disabled?: boolean
  required?: boolean
  onValueChange?: (value: string) => void
  class?: string
}

interface CalendarDay {
  date: Date
  key: string
  label: string
  selected: boolean
  today: boolean
  outside: boolean
  disabled: boolean
}

function padDatePart(v: number) { return String(v).padStart(2, '0') }
function formatDateValue(d: Date) {
  return `${d.getFullYear()}-${padDatePart(d.getMonth() + 1)}-${padDatePart(d.getDate())}`
}
function parseDateValue(v?: string): Date | undefined {
  if (!v || !/^\d{4}-\d{2}-\d{2}$/.test(v)) return undefined
  const [y, m, dd] = v.split('-').map(Number)
  const p = new Date(y, m - 1, dd)
  return p.getFullYear() === y && p.getMonth() === m - 1 && p.getDate() === dd ? p : undefined
}
function getMonthStart(d: Date) { return new Date(d.getFullYear(), d.getMonth(), 1) }
function addDays(d: Date, n: number) { const r = new Date(d); r.setDate(r.getDate() + n); return r }
function addMonths(d: Date, n: number) { return new Date(d.getFullYear(), d.getMonth() + n, 1) }
function isSameDay(a: Date, b: Date) {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate()
}
function getFirstDayOfWeek() {
  try {
    const w = (new Intl.Locale('en') as Intl.Locale & { weekInfo?: { firstDay?: number } }).weekInfo
    const f = w?.firstDay ?? 1; return f === 7 ? 0 : f
  } catch { return 1 }
}
function getWeekdayLabels() {
  const fmt = new Intl.DateTimeFormat('en', { weekday: 'short' })
  const first = getFirstDayOfWeek(); const base = new Date(2024, 0, 7)
  return Array.from({ length: 7 }, (_, i) => fmt.format(addDays(base, (first + i) % 7)))
}
function getMonthTitle(d: Date) {
  return new Intl.DateTimeFormat('en', { month: 'long', year: 'numeric' }).format(d)
}
function getCalendarDays(month: Date, sel: Date | undefined, minD: Date | undefined, maxD: Date | undefined): CalendarDay[] {
  const first = getFirstDayOfWeek(); const ms = getMonthStart(month)
  const off = (ms.getDay() - first + 7) % 7
  const dim = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate()
  const total = Math.ceil((off + dim) / 7) * 7
  const start = addDays(ms, -off); const today = new Date()
  return Array.from({ length: total }, (_, i) => {
    const date = addDays(start, i)
    return {
      date, key: formatDateValue(date), label: String(date.getDate()),
      selected: sel ? isSameDay(date, sel) : false,
      today: isSameDay(date, today), outside: date.getMonth() !== month.getMonth(),
      disabled: (minD ? date.getTime() < minD.getTime() : false) || (maxD ? date.getTime() > maxD.getTime() : false),
    }
  })
}

export function DatePicker(handle: Handle, setup: DatePickerSetup = {}) {
  const {
    variant, color, size, radius,
    labelPlacement = 'outside',
    clearable = false,
    fullWidth = true,
  } = setup

  let wrapperEl: HTMLElement | undefined
  let popoverEl: HTMLElement | undefined
  let isOpen = false
  let selectedValue = ''
  let displayedMonth = getMonthStart(new Date())
  let hasInitializedValue = false
  let lastInitialValue: string | undefined
  let currentOnValueChange: DatePickerProps['onValueChange']

  const popoverId = `${handle.id}-date-picker-popover`
  const anchorName = `--date-picker-anchor-${handle.id}`

  function syncPopover(show: boolean) {
    if (!popoverEl) return
    try {
      if (show && !popoverEl.matches(':popover-open')) popoverEl.showPopover()
      else if (!show && popoverEl.matches(':popover-open')) popoverEl.hidePopover()
    } catch {}
  }

  async function toggleOpen() {
    if (isOpen) {
      isOpen = false
      syncPopover(false)
    } else {
      const p = parseDateValue(selectedValue)
      displayedMonth = getMonthStart(p ?? new Date())
      isOpen = true
      await handle.update()
      syncPopover(true)
      return
    }
    await handle.update()
  }

  async function selectDate(date: Date) {
    const val = formatDateValue(date)
    selectedValue = val
    displayedMonth = getMonthStart(date)
    isOpen = false
    syncPopover(false)
    currentOnValueChange?.(val)
    await handle.update()
  }

  async function clearDate() {
    selectedValue = ''
    isOpen = false
    syncPopover(false)
    currentOnValueChange?.('')
    await handle.update()
  }

  return ({
    name,
    value,
    defaultValue,
    min,
    max,
    placeholder = 'YYYY-MM-DD',
    label,
    description,
    errorMessage,
    disabled,
    required,
    onValueChange,
    class: className,
  }: DatePickerProps) => {
    currentOnValueChange = onValueChange

    const nextInitialValue = defaultValue ?? value
    if (!hasInitializedValue || lastInitialValue !== nextInitialValue) {
      selectedValue = nextInitialValue ?? ''
      const p = parseDateValue(selectedValue)
      if (p) displayedMonth = getMonthStart(p)
      hasInitializedValue = true
      lastInitialValue = nextInitialValue
    }

    const resolvedValue = selectedValue
    const selectedDate = parseDateValue(resolvedValue)
    const minDate = parseDateValue(min)
    const maxDate = parseDateValue(max)
    const isInvalid = errorMessage != null && errorMessage !== ''
    const isInside = labelPlacement === 'inside'
    const labelEl = label ? <label class="date-picker-label">{label}</label> : null

    const weekdayLabels = isOpen ? getWeekdayLabels() : []
    const calendarDays = isOpen ? getCalendarDays(displayedMonth, selectedDate, minDate, maxDate) : []

    return (
      <div
        class={cls('date-picker-wrapper', className)}
        data-variant={variant}
        data-color={color}
        data-size={size}
        data-radius={radius}
        data-label-placement={labelPlacement}
        data-open={isOpen ? 'true' : undefined}
        data-disabled={disabled ? 'true' : undefined}
        data-required={required ? 'true' : undefined}
        data-invalid={isInvalid ? 'true' : undefined}
        data-has-value={resolvedValue ? 'true' : undefined}
        data-full-width={fullWidth ? 'true' : undefined}
        mix={[
          ref((node: HTMLElement, signal: AbortSignal) => {
            wrapperEl = node
            signal.addEventListener('abort', () => { wrapperEl = undefined })
          }),
          on('focusout', () => {
            requestAnimationFrame(() => {
              if (wrapperEl && !wrapperEl.contains(document.activeElement)) {
                if (isOpen) {
                  isOpen = false
                  syncPopover(false)
                  void handle.update()
                }
              }
            })
          }),
        ]}
      >
        {!isInside && labelEl}
        <div class="date-picker-main-wrapper">
          <div class="date-picker-field-wrapper" style={`anchor-name: ${anchorName}`}>
            {isInside && labelEl}
            <div class="date-picker-field">
              <input type="hidden" name={name} value={resolvedValue} />
              <input
                class="date-picker-input"
                type="text"
                value={resolvedValue}
                placeholder={placeholder}
                disabled={disabled}
                readOnly
                required={required}
                autoComplete="off"
                aria-invalid={isInvalid ? true : undefined}
                mix={[
                  ref((node: HTMLElement, signal: AbortSignal) => {
                    node.addEventListener('click', async () => {
                      if (disabled) return
                      await toggleOpen()
                    }, { signal })
                  }),
                ]}
              />
              {clearable && !disabled && (
                <span
                  data-slot="clearButton"
                  mix={[
                    ref((node: HTMLElement, signal: AbortSignal) => {
                      node.addEventListener('mousedown', (e: MouseEvent) => { e.preventDefault(); e.stopPropagation() }, { signal })
                      node.addEventListener('click', (e: MouseEvent) => { e.stopPropagation(); void clearDate() }, { signal })
                    }),
                  ]}
                >
                  <button type="button" class="date-picker-clear-btn" aria-label="Clear date" tabIndex={-1}>
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                      <path d={xIcon} />
                    </svg>
                  </button>
                </span>
              )}
              <button
                type="button"
                class="date-picker-selector-button"
                aria-label="Open calendar"
                aria-controls={popoverId}
                aria-haspopup="dialog"
                tabIndex={-1}
                disabled={disabled}
                mix={[
                  ref((node: HTMLElement, signal: AbortSignal) => {
                    node.addEventListener('click', async () => {
                      if (disabled) return
                      await toggleOpen()
                    }, { signal })
                  }),
                ]}
              >
                <svg class="date-picker-selector-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <rect x="3" y="4" width="18" height="18" rx="2" />
                  <line x1="16" y1="2" x2="16" y2="6" />
                  <line x1="8" y1="2" x2="8" y2="6" />
                  <line x1="3" y1="10" x2="21" y2="10" />
                </svg>
              </button>
            </div>
          </div>

          <div
            id={popoverId}
            class="date-picker-popover"
            popover="manual"
            role="dialog"
            style={`position-anchor: ${anchorName}`}
            mix={[
              ref((node: HTMLElement, signal: AbortSignal) => {
                popoverEl = node
                signal.addEventListener('abort', () => { popoverEl = undefined })
              }),
            ]}
          >
            <div class="date-picker-calendar">
              <div class="date-picker-calendar-content">
                <div class="date-picker-calendar-header">
                  <div class="date-picker-calendar-title">{getMonthTitle(displayedMonth)}</div>
                  <div class="date-picker-calendar-nav">
                    <button
                      type="button"
                      class="date-picker-calendar-nav-button"
                      aria-label="Previous month"
                      disabled={disabled}
                      mix={[ref((node: HTMLElement, signal: AbortSignal) => {
                        node.addEventListener('click', async () => {
                          displayedMonth = addMonths(displayedMonth, -1)
                          await handle.update()
                        }, { signal })
                      })]}
                    >
                      &#8249;
                    </button>
                    <button
                      type="button"
                      class="date-picker-calendar-nav-button"
                      aria-label="Next month"
                      disabled={disabled}
                      mix={[ref((node: HTMLElement, signal: AbortSignal) => {
                        node.addEventListener('click', async () => {
                          displayedMonth = addMonths(displayedMonth, 1)
                          await handle.update()
                        }, { signal })
                      })]}
                    >
                      &#8250;
                    </button>
                  </div>
                </div>
                <div class="date-picker-calendar-grid">
                  {weekdayLabels.map((wd, i) => (
                    <div key={`wd-${i}`} class="date-picker-calendar-weekday">{wd}</div>
                  ))}
                  {calendarDays.map((day) => (
                    <button
                      key={day.key}
                      type="button"
                      class="date-picker-calendar-day"
                      data-selected={day.selected ? 'true' : undefined}
                      data-today={day.today ? 'true' : undefined}
                      data-outside={day.outside ? 'true' : undefined}
                      data-disabled={day.disabled ? 'true' : undefined}
                      disabled={day.disabled || disabled}
                      aria-label={day.key}
                      mix={[ref((node: HTMLElement, signal: AbortSignal) => {
                        node.addEventListener('mousedown', async (e: MouseEvent) => {
                          e.preventDefault()
                          await selectDate(day.date)
                        }, { signal })
                      })]}
                    >
                      {day.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {(errorMessage || description) && (
            <div class="date-picker-helper">
              {errorMessage ? (
                <span class="date-picker-error">{errorMessage}</span>
              ) : description ? (
                <span class="date-picker-description">{description}</span>
              ) : null}
            </div>
          )}
        </div>
      </div>
    )
  }
}
