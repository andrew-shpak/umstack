<script lang="ts">
  import { onMount, tick, untrack } from 'svelte'
  import { CalendarState, cls, mergeAriaIds } from '@umstack/core'
  import type { CalendarOptions } from '@umstack/core'
  import type { CalendarProps } from './calendar.js'
  import '@umstack/core/css/calendar'

  let {
    value,
    defaultValue,
    focusedValue,
    defaultFocusedValue,
    locale,
    calendar,
    firstDayOfWeek,
    visibleMonths,
    fixedWeeks,
    min,
    max,
    unavailableDates,
    isDateUnavailable,
    disabled,
    readOnly,
    required,
    label,
    color = 'primary',
    description,
    errorMessage,
    showMonthAndYearPickers,
    onValueChange,
    onFocusChange,
    class: className,
    onkeydown,
    onfocusin,
    ...rest
  }: CalendarProps = $props()

  const componentId = $props.id()
  const id = `${componentId}-calendar`
  function calendarOptions(): CalendarOptions {
    return {
      value,
      defaultValue,
      focusedValue,
      defaultFocusedValue,
      locale,
      calendar,
      firstDayOfWeek,
      visibleMonths,
      fixedWeeks,
      min,
      max,
      unavailableDates,
      isDateUnavailable,
      disabled,
      readOnly,
      required,
    }
  }

  const calendarState = new CalendarState(untrack(calendarOptions))
  let version = $state(0)
  let root: HTMLDivElement | undefined = $state()

  const snapshot = $derived.by(() => {
    version
    calendarState.sync(calendarOptions())
    return {
      months: calendarState.months,
      month: calendarState.month,
      year: calendarState.year,
      monthsInYear: calendarState.monthsInYear,
      yearsInEra: calendarState.yearsInEra,
      previousDisabled: calendarState.previousDisabled,
      nextDisabled: calendarState.nextDisabled,
      focusedValue: calendarState.focusedValue,
    }
  })

  const helperId = $derived(errorMessage || description ? `${id}-helper` : undefined)

  function focusActiveDay() {
    void tick().then(() => {
      root?.querySelector<HTMLButtonElement>('[data-date][tabindex="0"]')?.focus()
    })
  }

  function notifyFocus() {
    onFocusChange?.(calendarState.focusedValue)
  }

  function select(dayValue: string) {
    snapshot
    const selected = calendarState.select(dayValue)
    if (selected === undefined) return
    version++
    onValueChange?.(selected)
    if (root?.contains(document.activeElement)) focusActiveDay()
  }

  function page(direction: -1 | 1) {
    snapshot
    calendarState.page(direction)
    version++
    notifyFocus()
  }

  function pick(month: number, year: number) {
    snapshot
    calendarState.setMonthYear(month, year)
    version++
    notifyFocus()
  }

  onMount(() => {
    const node = root
    if (!node) return
    const handleKeydown = (event: KeyboardEvent) => {
      onkeydown?.(event as KeyboardEvent & { currentTarget: EventTarget & HTMLDivElement })
      if (event.defaultPrevented) return
      if (!(event.target instanceof HTMLElement) || !event.target.hasAttribute('data-date')) return
      snapshot
      if (calendarState.key(event.key, event.shiftKey, getComputedStyle(node).direction === 'rtl')) {
        event.preventDefault()
        version++
        notifyFocus()
        focusActiveDay()
      }
    }
    const handleFocusin = (event: FocusEvent) => {
      onfocusin?.(event as FocusEvent & { currentTarget: EventTarget & HTMLDivElement })
      const dateValue = (event.target as HTMLElement | null)?.dataset.date
      if (dateValue && dateValue !== calendarState.focusedValue) {
        snapshot
        calendarState.focus(dateValue)
        for (const button of node.querySelectorAll<HTMLButtonElement>('[data-date]')) {
          button.tabIndex = button === event.target ? 0 : -1
        }
        version++
        notifyFocus()
      }
    }
    node.addEventListener('keydown', handleKeydown)
    node.addEventListener('focusin', handleFocusin)
    return () => {
      node.removeEventListener('keydown', handleKeydown)
      node.removeEventListener('focusin', handleFocusin)
    }
  })
</script>

<div
  {...rest}
  bind:this={root}
  class={cls('calendar', className as string | undefined)}
  role="group"
  aria-label={rest['aria-label'] ?? (label || 'Calendar')}
  aria-describedby={mergeAriaIds(rest['aria-describedby'], helperId)}
  aria-disabled={disabled || undefined}
  data-color={color || 'primary'}
>
  <div class="calendar-header">
    <button
      type="button"
      class="calendar-nav-button"
      aria-label="Previous month"
      disabled={snapshot.previousDisabled}
      onclick={() => page(-1)}
    >‹</button>
    <div class="calendar-title" aria-live="polite" aria-atomic="true">
      {snapshot.months.map((month) => month.title).join(' – ')}
    </div>
    <button
      type="button"
      class="calendar-nav-button"
      aria-label="Next month"
      disabled={snapshot.nextDisabled}
      onclick={() => page(1)}
    >›</button>
  </div>
  {#if showMonthAndYearPickers}
    <div class="calendar-pickers">
      <select
        aria-label="Month"
        {disabled}
        value={String(snapshot.month)}
        onchange={(event) => pick(Number(event.currentTarget.value), snapshot.year)}
      >
        {#each Array.from({ length: snapshot.monthsInYear }, (_, index) => index + 1) as monthNumber (monthNumber)}
          <option value={String(monthNumber)}>{calendarState.monthLabel(monthNumber)}</option>
        {/each}
      </select>
      <input
        type="number"
        aria-label="Year"
        min={1}
        max={snapshot.yearsInEra}
        value={String(snapshot.year)}
        {disabled}
        onchange={(event) => pick(snapshot.month, Number(event.currentTarget.value))}
      />
    </div>
  {/if}
  <div class="calendar-months">
    {#each snapshot.months as month (month.value)}
      <table class="calendar-grid" role="grid" aria-label={month.title} aria-readonly={readOnly || undefined}>
        <thead>
          <tr>
            {#each month.weekdays as weekday, index (index)}
              <th scope="col" abbr={weekday.long}>{weekday.short}</th>
            {/each}
          </tr>
        </thead>
        <tbody>
          {#each month.weeks as week, weekIndex (weekIndex)}
            <tr>
              {#each week as day (day.value)}
                <td aria-selected={day.selected}>
                  <button
                    type="button"
                    class="calendar-day"
                    data-date={day.value}
                    tabindex={day.focused && !day.disabled ? 0 : -1}
                    disabled={day.disabled}
                    aria-disabled={day.disabled || day.unavailable || undefined}
                    aria-label={day.label}
                    aria-current={day.today ? 'date' : undefined}
                    data-selected={day.selected ? 'true' : undefined}
                    data-today={day.today ? 'true' : undefined}
                    data-outside={day.outside ? 'true' : undefined}
                    data-unavailable={day.unavailable ? 'true' : undefined}
                    onclick={() => select(day.value)}
                  >{day.text}</button>
                </td>
              {/each}
            </tr>
          {/each}
        </tbody>
      </table>
    {/each}
  </div>
  {#if errorMessage || description}
    <p id={helperId} class="calendar-helper" data-invalid={errorMessage ? '' : undefined}>
      {errorMessage || description}
    </p>
  {/if}
</div>
