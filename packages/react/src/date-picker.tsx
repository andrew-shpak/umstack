import '@umstack/core/css/date-picker'
import {
  addDatePickerMonths,
  cls,
  formatDatePickerValue,
  getDatePickerDays,
  getDatePickerMonthTitle,
  getDatePickerWeekdayLabels,
  getMonthStart,
  mergeAriaIds,
  parseDatePickerValue,
  xIcon,
} from '@umstack/core'
import type { InputVariant, SemanticColor, Size, Radius, LabelPlacement } from '@umstack/core'
import { useState, useRef, useCallback, useEffect, useId, type Ref } from 'react'
import { mergeRefs } from './merge-refs.js'

export interface DatePickerProps {
  'aria-label'?: string
  'aria-labelledby'?: string
  'aria-describedby'?: string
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

const CALENDAR_ICON = (
  <svg aria-hidden="true" className="date-picker-selector-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="4" width="18" height="18" rx="2" />
    <line x1="16" y1="2" x2="16" y2="6" />
    <line x1="8" y1="2" x2="8" y2="6" />
    <line x1="3" y1="10" x2="21" y2="10" />
  </svg>
)

export function DatePicker({
  'aria-label': ariaLabel,
  'aria-labelledby': ariaLabelledby,
  'aria-describedby': ariaDescribedby,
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
  const inputId = `date-picker-input-${autoId}`
  const helperId = `date-picker-helper-${autoId}`
  const popoverId = `date-picker-popover-${autoId}`
  const anchorName = `--date-picker-anchor-${autoId}`
  const wrapperRef = useRef<HTMLDivElement>(null)
  const popoverRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  const isControlled = controlledValue !== undefined
  const [internalValue, setInternalValue] = useState(defaultValue ?? '')
  const resolvedValue = isControlled ? controlledValue : internalValue

  const [isOpen, setIsOpen] = useState(false)
  const [displayedMonth, setDisplayedMonth] = useState(() => {
    const p = parseDatePickerValue(resolvedValue)
    return getMonthStart(p ?? new Date())
  })

  const selectedDate = parseDatePickerValue(resolvedValue)
  const minDate = parseDatePickerValue(min)
  const maxDate = parseDatePickerValue(max)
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
    const val = formatDatePickerValue(date)
    if (!isControlled) setInternalValue(val)
    setDisplayedMonth(getMonthStart(date))
    setIsOpen(false)
    // The activated day button leaves the page with the calendar.
    inputRef.current?.focus()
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
        const p = parseDatePickerValue(resolvedValue)
        setDisplayedMonth(getMonthStart(p ?? new Date()))
      }
      return !prev
    })
  }, [disabled, resolvedValue])

  const weekdayLabels = isOpen ? getDatePickerWeekdayLabels() : []
  const calendarDays = isOpen ? getDatePickerDays(displayedMonth, selectedDate, minDate, maxDate) : []

  const labelEl = label ? <label className="date-picker-label" htmlFor={inputId}>{label}</label> : null

  return (
    <div
      ref={mergeRefs(wrapperRef, ref)}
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
              id={inputId}
              ref={inputRef}
              className="date-picker-input"
              type="text"
              value={resolvedValue}
              placeholder={placeholder}
              disabled={disabled}
              readOnly
              required={required}
              autoComplete="off"
              aria-label={ariaLabel}
              aria-labelledby={ariaLabelledby}
              aria-describedby={mergeAriaIds(ariaDescribedby, (errorMessage || description) ? helperId : undefined)}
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
                  <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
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
          aria-label={label ? `${label} calendar` : 'Calendar'}
          style={{ positionAnchor: anchorName } as React.CSSProperties}
        >
          <div className="date-picker-calendar">
            <div className="date-picker-calendar-content">
              <div className="date-picker-calendar-header">
                <div className="date-picker-calendar-title">
                  {getDatePickerMonthTitle(displayedMonth)}
                </div>
                <div className="date-picker-calendar-nav">
                  <button
                    type="button"
                    className="date-picker-calendar-nav-button"
                    aria-label="Previous month"
                    onClick={() => setDisplayedMonth((m) => addDatePickerMonths(m, -1))}
                  >
                    &#8249;
                  </button>
                  <button
                    type="button"
                    className="date-picker-calendar-nav-button"
                    aria-label="Next month"
                    onClick={() => setDisplayedMonth((m) => addDatePickerMonths(m, 1))}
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
                    key={day.key}
                    type="button"
                    className="date-picker-calendar-day"
                    data-selected={day.selected ? 'true' : undefined}
                    data-today={day.today ? 'true' : undefined}
                    data-outside={day.outside ? 'true' : undefined}
                    data-disabled={day.disabled ? 'true' : undefined}
                    disabled={day.disabled || disabled}
                    aria-label={day.key}
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => selectDate(day.date)}
                  >
                    {day.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {(errorMessage || description) && (
          <div className="date-picker-helper" id={helperId}>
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
