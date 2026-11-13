<script lang="ts">
  import { untrack } from 'svelte'
  import '@umstack/core/css/date-picker'
  import { xIcon } from '@umstack/core'
  import type { InputVariant, SemanticColor, Size, Radius, LabelPlacement } from '@umstack/core'

  interface CalendarDay {
    date: Date
    key: string
    label: string
    selected: boolean
    today: boolean
    outside: boolean
    disabled: boolean
  }

  interface Props {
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
    onValueChange?: (value: string) => void
  }

  let {
    variant,
    color,
    size,
    radius,
    labelPlacement = 'outside',
    name,
    value = $bindable(''),
    defaultValue,
    min,
    max,
    placeholder = 'YYYY-MM-DD',
    label,
    description,
    errorMessage,
    disabled = false,
    required = false,
    clearable = false,
    fullWidth = false,
    onValueChange,
  }: Props = $props()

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

  let wrapperRef: HTMLElement | undefined = $state(undefined)
  let popoverRef: HTMLElement | undefined = $state(undefined)
  let inputRef: HTMLInputElement | undefined = $state(undefined)
  let isOpen = $state(false)
  let displayedMonth = $state(getMonthStart(parseDateValue(value) ?? new Date()))

  const id = `date-picker-${crypto.randomUUID().slice(0, 8)}`
  const popoverId = `${id}-popover`
  const anchorName = `--date-picker-anchor-${id}`

  // Initialize from defaultValue
  untrack(() => {
    if (defaultValue && !value) value = defaultValue
  })

  let selectedDate = $derived(parseDateValue(value))
  let minDate = $derived(parseDateValue(min))
  let maxDate = $derived(parseDateValue(max))
  let isInvalid = $derived(errorMessage != null && errorMessage !== '')
  let isInside = $derived(labelPlacement === 'inside')
  let weekdayLabels = $derived(isOpen ? getWeekdayLabels() : [])
  let calendarDays = $derived(isOpen ? getCalendarDays(displayedMonth, selectedDate, minDate, maxDate) : [])

  function syncPopover(show: boolean) {
    if (!popoverRef) return
    try {
      if (show && !popoverRef.matches(':popover-open')) popoverRef.showPopover()
      else if (!show && popoverRef.matches(':popover-open')) popoverRef.hidePopover()
    } catch {}
  }

  function toggleOpen() {
    if (disabled) return
    if (isOpen) {
      isOpen = false
      syncPopover(false)
    } else {
      const p = parseDateValue(value)
      displayedMonth = getMonthStart(p ?? new Date())
      isOpen = true
      syncPopover(true)
    }
  }

  function selectDate(date: Date) {
    const val = formatDateValue(date)
    value = val
    displayedMonth = getMonthStart(date)
    isOpen = false
    syncPopover(false)
    inputRef?.focus({ preventScroll: true })
    onValueChange?.(val)
  }

  function clearDate() {
    value = ''
    isOpen = false
    syncPopover(false)
    onValueChange?.('')
  }

  function handleFocusOut() {
    requestAnimationFrame(() => {
      if (wrapperRef && !wrapperRef.contains(document.activeElement)) {
        isOpen = false
        syncPopover(false)
      }
    })
  }

  function prevMonth() { displayedMonth = addMonths(displayedMonth, -1) }
  function nextMonth() { displayedMonth = addMonths(displayedMonth, 1) }
</script>

<div
  bind:this={wrapperRef}
  class="date-picker-wrapper"
  data-variant={variant}
  data-color={color}
  data-size={size}
  data-radius={radius}
  data-label-placement={labelPlacement}
  data-open={isOpen ? 'true' : undefined}
  data-disabled={disabled ? 'true' : undefined}
  data-required={required ? 'true' : undefined}
  data-invalid={isInvalid ? 'true' : undefined}
  data-has-value={value ? 'true' : undefined}
  data-full-width={fullWidth ? 'true' : undefined}
  onfocusout={handleFocusOut}
>
  {#if label && !isInside}
    <label for={id} class="date-picker-label">{label}</label>
  {/if}
  <div class="date-picker-main-wrapper">
    <div class="date-picker-field-wrapper"
      style="anchor-name: {anchorName}">
      {#if label && isInside}
        <label for={id} class="date-picker-label">{label}</label>
      {/if}
      <div class="date-picker-field">
        <input type="hidden" {name} {value} />
        <input
          bind:this={inputRef}
          class="date-picker-input"
          {id}
          type="text"
          {value}
          {placeholder}
          {disabled}
          readonly
          required={required}
          autocomplete="off"
          aria-invalid={isInvalid || undefined}
          onclick={toggleOpen}
        />
        {#if clearable && !disabled}
          <span data-slot="clearButton">
            <button type="button" class="date-picker-clear-btn" aria-label="Clear date"
              onmousedown={(e) => { e.preventDefault(); e.stopPropagation() }}
              onclick={(e) => { e.stopPropagation(); clearDate() }}
            >
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d={xIcon} />
              </svg>
            </button>
          </span>
        {/if}
        <button
          type="button"
          class="date-picker-selector-button"
          aria-label="Open calendar"
          aria-controls={popoverId}
          aria-haspopup="dialog"
          tabindex="-1"
          {disabled}
          onclick={toggleOpen}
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
      bind:this={popoverRef}
      id={popoverId}
      class="date-picker-popover"
      popover="manual"
      role="dialog"
      style="position-anchor: {anchorName}"
    >
      <div class="date-picker-calendar">
        <div class="date-picker-calendar-content">
          <div class="date-picker-calendar-header">
            <div class="date-picker-calendar-title">{getMonthTitle(displayedMonth)}</div>
            <div class="date-picker-calendar-nav">
              <button type="button" class="date-picker-calendar-nav-button" aria-label="Previous month" onclick={prevMonth}>&#8249;</button>
              <button type="button" class="date-picker-calendar-nav-button" aria-label="Next month" onclick={nextMonth}>&#8250;</button>
            </div>
          </div>
          <div class="date-picker-calendar-grid">
            {#each weekdayLabels as wd, i}
              <div class="date-picker-calendar-weekday">{wd}</div>
            {/each}
            {#each calendarDays as day (day.key)}
              <button
                type="button"
                class="date-picker-calendar-day"
                data-selected={day.selected ? 'true' : undefined}
                data-today={day.today ? 'true' : undefined}
                data-outside={day.outside ? 'true' : undefined}
                data-disabled={day.disabled ? 'true' : undefined}
                disabled={day.disabled || disabled}
                aria-label={day.key}
                onclick={() => selectDate(day.date)}
              >
                {day.label}
              </button>
            {/each}
          </div>
        </div>
      </div>
    </div>

    {#if errorMessage || description}
      <div class="date-picker-helper">
        {#if errorMessage}
          <span class="date-picker-error">{errorMessage}</span>
        {:else if description}
          <span class="date-picker-description">{description}</span>
        {/if}
      </div>
    {/if}
  </div>
</div>
