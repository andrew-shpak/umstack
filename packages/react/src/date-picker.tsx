import '@umstack/core/css/date-picker'
import { cls, xIcon } from '@umstack/core'
import type { InputVariant, SemanticColor, Size, Radius, LabelPlacement } from '@umstack/core'
import { useState, useRef, useCallback, useEffect, useId, type Ref } from 'react'

export interface DatePickerProps {
  variant?: InputVariant
  color?: SemanticColor
  size?: Size
  radius?: Radius
  labelPlacement?: LabelPlacement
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
  clearable?: boolean
  fullWidth?: boolean
  className?: string
  ref?: Ref<HTMLElement>
  onValueChange?: (value: string) => void
}

interface CalendarDay {
  date: Date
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
  const [y, m, d] = v.split('-').map(Number)
  const p = new Date(y, m - 1, d)
  return p.getFullYear() === y && p.getMonth() === m - 1 && p.getDate() === d ? p : undefined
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
    const f = w?.firstDay ?? 1
    return f === 7 ? 0 : f
  } catch { return 1 }
}
function getWeekdayLabels() {
  const fmt = new Intl.DateTimeFormat('en', { weekday: 'short' })
  const first = getFirstDayOfWeek()
  const base = new Date(2024, 0, 7)
  return Array.from({ length: 7 }, (_, i) => fmt.format(addDays(base, (first + i) % 7)))
}
function getMonthTitle(d: Date) {
  return new Intl.DateTimeFormat('en', { month: 'long', year: 'numeric' }).format(d)
}
function getCalendarDays(month: Date, sel: Date | undefined, minD: Date | undefined, maxD: Date | undefined): CalendarDay[] {
  const first = getFirstDayOfWeek()
  const ms = getMonthStart(month)
  const off = (ms.getDay() - first + 7) % 7
  const dim = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate()
  const total = Math.ceil((off + dim) / 7) * 7
  const start = addDays(ms, -off)
  const today = new Date()
  return Array.from({ length: total }, (_, i) => {
    const date = addDays(start, i)
    return {
      date, label: String(date.getDate()),
      selected: sel ? isSameDay(date, sel) : false,
      today: isSameDay(date, today),
      outside: date.getMonth() !== month.getMonth(),
      disabled: (minD ? date.getTime() < minD.getTime() : false) || (maxD ? date.getTime() > maxD.getTime() : false),
    }
  })
}

const CALENDAR_ICON = (
  <svg className="date-picker-selector-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="4" width="18" height="18" rx="2" />
    <line x1="16" y1="2" x2="16" y2="6" />
    <line x1="8" y1="2" x2="8" y2="6" />
    <line x1="3" y1="10" x2="21" y2="10" />
  </svg>
)

export function DatePicker({
  variant,
  color,
  size,
  radius,
  labelPlacement = 'outside',
  name,
  value: controlledValue,
  defaultValue,
  min,
  max,
  placeholder = 'YYYY-MM-DD',
  label,
  description,
  errorMessage,
  disabled,
  required,
  clearable,
  fullWidth,
  className,
  ref,
  onValueChange,
}: DatePickerProps) {
  const autoId = useId()
  const popoverId = `date-picker-popover-${autoId}`
  const anchorName = `--date-picker-anchor-${autoId}`
  const wrapperRef = useRef<HTMLDivElement>(null)
  const popoverRef = useRef<HTMLDivElement>(null)

  const isControlled = controlledValue !== undefined
  const [internalValue, setInternalValue] = useState(defaultValue ?? '')
  const resolvedValue = isControlled ? controlledValue : internalValue

  const [isOpen, setIsOpen] = useState(false)
  const [displayedMonth, setDisplayedMonth] = useState(() => {
    const p = parseDateValue(resolvedValue)
    return getMonthStart(p ?? new Date())
  })

  const selectedDate = parseDateValue(resolvedValue)
  const minDate = parseDateValue(min)
  const maxDate = parseDateValue(max)
  const isInvalid = errorMessage != null && errorMessage !== ''
  const isInside = labelPlacement === 'inside'

  // Sync popover
  useEffect(() => {
    const el = popoverRef.current
    if (!el) return
    try {
      if (isOpen && !el.matches(':popover-open')) el.showPopover()
      else if (!isOpen && el.matches(':popover-open')) el.hidePopover()
    } catch {}
  }, [isOpen])

  // Close on outside focus
  useEffect(() => {
    const wrapper = wrapperRef.current
    if (!wrapper) return
    const handle = () => {
      requestAnimationFrame(() => {
        if (wrapper && !wrapper.contains(document.activeElement)) {
          setIsOpen(false)
        }
      })
    }
    wrapper.addEventListener('focusout', handle)
    return () => wrapper.removeEventListener('focusout', handle)
  }, [])

  const selectDate = useCallback((date: Date) => {
    const val = formatDateValue(date)
    if (!isControlled) setInternalValue(val)
    setDisplayedMonth(getMonthStart(date))
    setIsOpen(false)
    onValueChange?.(val)
  }, [isControlled, onValueChange])

  const clearDate = useCallback(() => {
    if (!isControlled) setInternalValue('')
    setIsOpen(false)
    onValueChange?.('')
  }, [isControlled, onValueChange])

  const toggleOpen = useCallback(() => {
    if (disabled) return
    setIsOpen((prev) => {
      if (!prev) {
        const p = parseDateValue(resolvedValue)
        setDisplayedMonth(getMonthStart(p ?? new Date()))
      }
      return !prev
    })
  }, [disabled, resolvedValue])

  const weekdayLabels = isOpen ? getWeekdayLabels() : []
  const calendarDays = isOpen ? getCalendarDays(displayedMonth, selectedDate, minDate, maxDate) : []

  const labelEl = label ? <label className="date-picker-label">{label}</label> : null

  return (
    <div
      ref={(node) => {
        (wrapperRef as React.MutableRefObject<HTMLDivElement | null>).current = node
        if (typeof ref === 'function') ref(node)
        else if (ref && typeof ref === 'object') (ref as React.MutableRefObject<HTMLElement | null>).current = node
      }}
      className={cls('date-picker-wrapper', className)}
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
    >
      {!isInside && labelEl}
      <div className="date-picker-main-wrapper">
        <div
          className="date-picker-field-wrapper"
          style={{ anchorName } as React.CSSProperties}
        >
          {isInside && labelEl}
          <div className="date-picker-field">
            <input type="hidden" name={name} value={resolvedValue} />
            <input
              className="date-picker-input"
              type="text"
              value={resolvedValue}
              placeholder={placeholder}
              disabled={disabled}
              readOnly
              required={required}
              autoComplete="off"
              aria-invalid={isInvalid || undefined}
              onClick={toggleOpen}
            />
            {clearable && !disabled && (
              <span data-slot="clearButton">
                <button
                  type="button"
                  className="date-picker-clear-btn"
                  aria-label="Clear date"
                  tabIndex={-1}
                  onMouseDown={(e) => { e.preventDefault(); e.stopPropagation() }}
                  onClick={(e) => { e.stopPropagation(); clearDate() }}
                >
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d={xIcon} />
                  </svg>
                </button>
              </span>
            )}
            <button
              type="button"
              className="date-picker-selector-button"
              aria-label="Open calendar"
              aria-controls={popoverId}
              aria-haspopup="dialog"
              tabIndex={-1}
              disabled={disabled}
              onClick={toggleOpen}
            >
              {CALENDAR_ICON}
            </button>
          </div>
        </div>

        <div
          ref={popoverRef}
          id={popoverId}
          className="date-picker-popover"
          popover="manual"
          role="dialog"
          style={{ positionAnchor: anchorName } as React.CSSProperties}
        >
          <div className="date-picker-calendar">
            <div className="date-picker-calendar-content">
              <div className="date-picker-calendar-header">
                <div className="date-picker-calendar-title">
                  {getMonthTitle(displayedMonth)}
                </div>
                <div className="date-picker-calendar-nav">
                  <button
                    type="button"
                    className="date-picker-calendar-nav-button"
                    aria-label="Previous month"
                    onClick={() => setDisplayedMonth((m) => addMonths(m, -1))}
                  >
                    &#8249;
                  </button>
                  <button
                    type="button"
                    className="date-picker-calendar-nav-button"
                    aria-label="Next month"
                    onClick={() => setDisplayedMonth((m) => addMonths(m, 1))}
                  >
                    &#8250;
                  </button>
                </div>
              </div>
              <div className="date-picker-calendar-grid">
                {weekdayLabels.map((wd, i) => (
                  <div key={`wd-${i}`} className="date-picker-calendar-weekday">{wd}</div>
                ))}
                {calendarDays.map((day) => (
                  <button
                    key={formatDateValue(day.date)}
                    type="button"
                    className="date-picker-calendar-day"
                    data-selected={day.selected ? 'true' : undefined}
                    data-today={day.today ? 'true' : undefined}
                    data-outside={day.outside ? 'true' : undefined}
                    data-disabled={day.disabled ? 'true' : undefined}
                    disabled={day.disabled || disabled}
                    aria-label={formatDateValue(day.date)}
                    onMouseDown={(e) => {
                      e.preventDefault()
                      selectDate(day.date)
                    }}
                  >
                    {day.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {(errorMessage || description) && (
          <div className="date-picker-helper">
            {errorMessage ? (
              <span className="date-picker-error">{errorMessage}</span>
            ) : description ? (
              <span className="date-picker-description">{description}</span>
            ) : null}
          </div>
        )}
      </div>
    </div>
  )
}
