<script lang="ts">
  import { untrack } from 'svelte'
  import '@umstack/core/css/date-picker'
  import {
    addDatePickerMonths,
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

  interface Props {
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
    onValueChange?: (value: string) => void
  }

  let {
    'aria-label': ariaLabel,
    'aria-labelledby': ariaLabelledby,
    'aria-describedby': ariaDescribedby,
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

  let wrapperRef: HTMLElement | undefined = $state(undefined)
  let popoverRef: HTMLElement | undefined = $state(undefined)
  let inputRef: HTMLInputElement | undefined = $state(undefined)
  let isOpen = $state(false)
  let displayedMonth = $state(getMonthStart(parseDatePickerValue(value) ?? new Date()))

  const id = `date-picker-${crypto.randomUUID().slice(0, 8)}`
  const popoverId = `${id}-popover`
  const anchorName = `--date-picker-anchor-${id}`

  // Initialize from defaultValue
  untrack(() => {
    if (defaultValue && !value) value = defaultValue
  })

  let selectedDate = $derived(parseDatePickerValue(value))
  let minDate = $derived(parseDatePickerValue(min))
  let maxDate = $derived(parseDatePickerValue(max))
  let isInvalid = $derived(errorMessage != null && errorMessage !== '')
  let isInside = $derived(labelPlacement === 'inside')
  let weekdayLabels = $derived(isOpen ? getDatePickerWeekdayLabels() : [])
  let calendarDays = $derived(isOpen ? getDatePickerDays(displayedMonth, selectedDate, minDate, maxDate) : [])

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
      const p = parseDatePickerValue(value)
      displayedMonth = getMonthStart(p ?? new Date())
      isOpen = true
      syncPopover(true)
    }
  }

  function selectDate(date: Date) {
    const val = formatDatePickerValue(date)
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

  function prevMonth() { displayedMonth = addDatePickerMonths(displayedMonth, -1) }
  function nextMonth() { displayedMonth = addDatePickerMonths(displayedMonth, 1) }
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
          aria-label={ariaLabel}
          aria-labelledby={ariaLabelledby}
          aria-describedby={mergeAriaIds(ariaDescribedby, (errorMessage || description) ? `${id}-helper` : undefined)}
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
              <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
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
          aria-expanded={isOpen}
          tabindex="-1"
          {disabled}
          onclick={toggleOpen}
        >
          <svg aria-hidden="true" class="date-picker-selector-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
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
            <div class="date-picker-calendar-title">{getDatePickerMonthTitle(displayedMonth)}</div>
            <div class="date-picker-calendar-nav">
              <button type="button" class="date-picker-calendar-nav-button" aria-label="Previous month" onclick={prevMonth}>&#8249;</button>
              <button type="button" class="date-picker-calendar-nav-button" aria-label="Next month" onclick={nextMonth}>&#8250;</button>
            </div>
          </div>
          <div class="date-picker-calendar-grid">
            {#each weekdayLabels as wd}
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
      <div class="date-picker-helper" id={`${id}-helper`}>
        {#if errorMessage}
          <span class="date-picker-error">{errorMessage}</span>
        {:else if description}
          <span class="date-picker-description">{description}</span>
        {/if}
      </div>
    {/if}
  </div>
</div>
