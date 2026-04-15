import '@umstack/core/css/date-picker'
import { splitProps, createSignal, createUniqueId, onMount, createMemo } from 'solid-js'
import type { JSX } from 'solid-js'
import { xIcon } from '@umstack/core'
import type { InputVariant, SemanticColor, Size, Radius, LabelPlacement } from '@umstack/core'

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
  class?: string
  ref?: (el: HTMLElement) => void
  onValueChange?: (value: string) => void
}

const LOCAL_KEYS = [
  'variant', 'color', 'size', 'radius', 'labelPlacement',
  'name', 'value', 'defaultValue', 'min', 'max', 'placeholder',
  'label', 'description', 'errorMessage', 'disabled', 'required',
  'clearable', 'fullWidth', 'class', 'ref', 'onValueChange',
] as const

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

export function DatePicker(props: DatePickerProps) {
  const [local] = splitProps(props, [...LOCAL_KEYS])

  const autoId = createUniqueId()
  const popoverId = `date-picker-popover-${autoId}`
  const anchorName = `--date-picker-anchor-${autoId}`

  const isControlled = () => local.value !== undefined
  const [internalValue, setInternalValue] = createSignal(local.defaultValue ?? '')
  const resolvedValue = () => isControlled() ? (local.value ?? '') : internalValue()

  const [isOpen, setIsOpen] = createSignal(false)
  const [displayedMonth, setDisplayedMonth] = createSignal(() => {
    const p = parseDateValue(resolvedValue())
    return getMonthStart(p ?? new Date())
  })

  const selectedDate = createMemo(() => parseDateValue(resolvedValue()))
  const minDate = createMemo(() => parseDateValue(local.min))
  const maxDate = createMemo(() => parseDateValue(local.max))
  const isInvalid = () => local.errorMessage != null && local.errorMessage !== ''
  const isInside = () => local.labelPlacement === 'inside'

  let wrapperEl!: HTMLDivElement
  let popoverEl!: HTMLDivElement

  function syncPopover(show: boolean) {
    if (!popoverEl) return
    try {
      if (show && !popoverEl.matches(':popover-open')) popoverEl.showPopover()
      else if (!show && popoverEl.matches(':popover-open')) popoverEl.hidePopover()
    } catch {}
  }

  function toggleOpen() {
    if (local.disabled) return
    if (isOpen()) {
      setIsOpen(false)
      syncPopover(false)
    } else {
      const p = parseDateValue(resolvedValue())
      setDisplayedMonth(() => getMonthStart(p ?? new Date()))
      setIsOpen(true)
      syncPopover(true)
    }
  }

  function selectDate(date: Date) {
    const val = formatDateValue(date)
    if (!isControlled()) setInternalValue(val)
    setDisplayedMonth(() => getMonthStart(date))
    setIsOpen(false)
    syncPopover(false)
    local.onValueChange?.(val)
  }

  function clearDate() {
    if (!isControlled()) setInternalValue('')
    setIsOpen(false)
    syncPopover(false)
    local.onValueChange?.('')
  }

  onMount(() => {
    wrapperEl.addEventListener('focusout', () => {
      requestAnimationFrame(() => {
        if (wrapperEl && !wrapperEl.contains(document.activeElement)) {
          setIsOpen(false)
          syncPopover(false)
        }
      })
    })
  })

  const weekdayLabels = createMemo(() => isOpen() ? getWeekdayLabels() : [])
  const calendarDays = createMemo(() =>
    isOpen() ? getCalendarDays(displayedMonth()(), selectedDate(), minDate(), maxDate()) : []
  )
  const monthTitle = createMemo(() => getMonthTitle(displayedMonth()()))

  const labelEl = () => local.label ? <label class="date-picker-label">{local.label}</label> : null

  return (
    <div
      ref={(node: HTMLDivElement) => { wrapperEl = node; local.ref?.(node) }}
      class={local.class ? `date-picker-wrapper ${local.class}` : 'date-picker-wrapper'}
      data-variant={local.variant}
      data-color={local.color}
      data-size={local.size}
      data-radius={local.radius}
      data-label-placement={local.labelPlacement}
      data-open={isOpen() ? 'true' : undefined}
      data-disabled={local.disabled ? 'true' : undefined}
      data-required={local.required ? 'true' : undefined}
      data-invalid={isInvalid() ? 'true' : undefined}
      data-has-value={resolvedValue() ? 'true' : undefined}
      data-full-width={local.fullWidth ? 'true' : undefined}
    >
      {!isInside() && labelEl()}
      <div class="date-picker-main-wrapper">
        <div class="date-picker-field-wrapper" style={`anchor-name: ${anchorName}`}>
          {isInside() && labelEl()}
          <div class="date-picker-field">
            <input type="hidden" name={local.name} value={resolvedValue()} />
            <input
              class="date-picker-input"
              type="text"
              value={resolvedValue()}
              placeholder={local.placeholder ?? 'YYYY-MM-DD'}
              disabled={local.disabled}
              readOnly
              required={local.required}
              autocomplete="off"
              aria-invalid={isInvalid() || undefined}
              onClick={toggleOpen}
            />
            {local.clearable && !local.disabled && (
              <span data-slot="clearButton">
                <button
                  type="button"
                  class="date-picker-clear-btn"
                  aria-label="Clear date"
                  tabIndex={-1}
                  onMouseDown={(e: MouseEvent) => { e.preventDefault(); e.stopPropagation() }}
                  onClick={(e: MouseEvent) => { e.stopPropagation(); clearDate() }}
                >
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
              disabled={local.disabled}
              onClick={toggleOpen}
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
          ref={popoverEl!}
          id={popoverId}
          class="date-picker-popover"
          popover="manual"
          role="dialog"
          style={`position-anchor: ${anchorName}`}
        >
          <div class="date-picker-calendar">
            <div class="date-picker-calendar-content">
              <div class="date-picker-calendar-header">
                <div class="date-picker-calendar-title">{monthTitle()}</div>
                <div class="date-picker-calendar-nav">
                  <button
                    type="button"
                    class="date-picker-calendar-nav-button"
                    aria-label="Previous month"
                    onClick={() => setDisplayedMonth(() => addMonths(displayedMonth()(), -1))}
                  >
                    &#8249;
                  </button>
                  <button
                    type="button"
                    class="date-picker-calendar-nav-button"
                    aria-label="Next month"
                    onClick={() => setDisplayedMonth(() => addMonths(displayedMonth()(), 1))}
                  >
                    &#8250;
                  </button>
                </div>
              </div>
              <div class="date-picker-calendar-grid">
                {weekdayLabels().map((wd, i) => (
                  <div class="date-picker-calendar-weekday">{wd}</div>
                ))}
                {calendarDays().map((day) => (
                  <button
                    type="button"
                    class="date-picker-calendar-day"
                    data-selected={day.selected ? 'true' : undefined}
                    data-today={day.today ? 'true' : undefined}
                    data-outside={day.outside ? 'true' : undefined}
                    data-disabled={day.disabled ? 'true' : undefined}
                    disabled={day.disabled || local.disabled}
                    aria-label={day.key}
                    onMouseDown={(e: MouseEvent) => { e.preventDefault(); selectDate(day.date) }}
                  >
                    {day.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {(local.errorMessage || local.description) && (
          <div class="date-picker-helper">
            {local.errorMessage ? (
              <span class="date-picker-error">{local.errorMessage}</span>
            ) : local.description ? (
              <span class="date-picker-description">{local.description}</span>
            ) : null}
          </div>
        )}
      </div>
    </div>
  )
}
