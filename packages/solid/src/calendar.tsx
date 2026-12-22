import { createMemo, createSignal, createUniqueId, flush, For, omit, onCleanup, Show, untrack } from 'solid-js'
import type { JSX } from '@solidjs/web'
import { CalendarState, mergeAriaIds } from '@umstack/core'
import type { CalendarCell, CalendarMonth, CalendarOptions, SemanticColor } from '@umstack/core'
import { callHandler } from './events.js'
import '@umstack/core/css/calendar'

export interface CalendarProps extends CalendarOptions, Omit<JSX.HTMLAttributes<HTMLDivElement>, 'color' | 'children' | 'aria-describedby' | 'onKeyDown' | 'onFocusIn'> {
  label?: string
  'aria-describedby'?: string
  color?: SemanticColor
  description?: string
  errorMessage?: string
  showMonthAndYearPickers?: boolean
  onValueChange?: (value: string) => void
  onFocusChange?: (value: string) => void
  onKeyDown?: JSX.EventHandlerUnion<HTMLDivElement, KeyboardEvent>
  onFocusIn?: JSX.EventHandlerUnion<HTMLDivElement, FocusEvent>
}

function readCalendarOptions(props: CalendarProps): CalendarOptions {
  return {
    value: props.value,
    defaultValue: props.defaultValue,
    focusedValue: props.focusedValue,
    defaultFocusedValue: props.defaultFocusedValue,
    locale: props.locale,
    calendar: props.calendar,
    firstDayOfWeek: props.firstDayOfWeek,
    visibleMonths: props.visibleMonths,
    fixedWeeks: props.fixedWeeks,
    min: props.min,
    max: props.max,
    unavailableDates: props.unavailableDates,
    isDateUnavailable: props.isDateUnavailable,
    disabled: props.disabled,
    readOnly: props.readOnly,
    required: props.required,
  }
}

export function Calendar(props: CalendarProps) {
  const rest = omit(
    props,
    'value', 'defaultValue', 'focusedValue', 'defaultFocusedValue',
    'locale', 'calendar', 'firstDayOfWeek', 'visibleMonths', 'fixedWeeks',
    'min', 'max', 'unavailableDates', 'isDateUnavailable', 'disabled', 'readOnly', 'required',
    'label', 'color', 'description', 'errorMessage', 'showMonthAndYearPickers',
    'onValueChange', 'onFocusChange', 'onKeyDown', 'onFocusIn',
    'aria-label', 'aria-describedby', 'class', 'ref',
  )
  const helperId = `${createUniqueId().replace(/[^a-zA-Z0-9_-]/g, '-')}-calendar-helper`

  const state = untrack(() => new CalendarState(readCalendarOptions(props)))
  const [version, setVersion] = createSignal(0)
  let root: HTMLDivElement | undefined
  let disposed = false
  onCleanup(() => { disposed = true })

  const snapshot = createMemo(() => {
    version()
    state.sync(readCalendarOptions(props))
    const months = state.months
    const monthOptions = Array.from({ length: state.monthsInYear }, (_, index) => ({
      value: index + 1,
      label: state.monthLabel(index + 1),
    }))
    return {
      months,
      monthMap: new Map(months.map(month => [month.value, month])),
      monthKeys: months.map(month => month.value),
      title: months.map(month => month.title).join(' – '),
      month: state.month,
      year: state.year,
      yearsInEra: state.yearsInEra,
      monthOptions,
      previousDisabled: state.previousDisabled,
      nextDisabled: state.nextDisabled,
    }
  })

  const focusActive = () => {
    if (disposed || !root?.isConnected) return
    root.querySelector<HTMLButtonElement>('[data-date][tabindex="0"]')?.focus()
  }

  const update = (focus = false) => {
    setVersion(value => value + 1)
    flush()
    if (focus) {
      focusActive()
      queueMicrotask(focusActive)
    }
  }

  const notifyFocus = () => props.onFocusChange?.(state.focusedValue)

  const select = (value: string) => {
    snapshot()
    const selected = state.select(value)
    if (selected !== undefined) {
      const hadFocus = Boolean(root?.contains(document.activeElement))
      update(hadFocus)
      props.onValueChange?.(selected)
    }
  }

  const page = (direction: -1 | 1) => {
    snapshot()
    state.page(direction)
    update()
    notifyFocus()
  }

  const pick = (month: number, year: number) => {
    snapshot()
    state.setMonthYear(month, year)
    update()
    notifyFocus()
  }

  const handleKeyDown: JSX.EventHandler<HTMLDivElement, KeyboardEvent> = event => {
    callHandler(props.onKeyDown, event)
    if (event.defaultPrevented) return
    if (!(event.target instanceof HTMLElement) || !event.target.hasAttribute('data-date')) return
    snapshot()
    if (state.key(event.key, event.shiftKey, getComputedStyle(event.currentTarget).direction === 'rtl')) {
      event.preventDefault()
      update(true)
      notifyFocus()
    }
  }

  const handleFocusIn: JSX.EventHandler<HTMLDivElement, FocusEvent> = event => {
    callHandler(props.onFocusIn, event)
    const value = (event.target as HTMLElement | null)?.dataset?.date
    if (value && value !== state.focusedValue) {
      state.focus(value)
      update()
      notifyFocus()
    }
  }

  const weekdayIndices = [0, 1, 2, 3, 4, 5, 6] as const

  return (
    <div
      {...rest}
      ref={node => {
        root = node
        untrack(() => { if (typeof props.ref === 'function') props.ref(node) })
      }}
      class={['calendar', props.class]}
      role="group"
      aria-label={props['aria-label'] ?? props.label ?? 'Calendar'}
      aria-describedby={mergeAriaIds(props['aria-describedby'], props.errorMessage || props.description ? helperId : undefined)}
      aria-disabled={props.disabled ? 'true' : undefined}
      data-color={props.color || 'primary'}
      onKeyDown={handleKeyDown}
      onFocusIn={handleFocusIn}
    >
      <div class="calendar-header">
        <button
          type="button"
          class="calendar-nav-button"
          aria-label="Previous month"
          disabled={snapshot().previousDisabled}
          onClick={() => page(-1)}
        >
          ‹
        </button>
        <div class="calendar-title" aria-live="polite" aria-atomic="true">
          {snapshot().title}
        </div>
        <button
          type="button"
          class="calendar-nav-button"
          aria-label="Next month"
          disabled={snapshot().nextDisabled}
          onClick={() => page(1)}
        >
          ›
        </button>
      </div>

      <Show when={props.showMonthAndYearPickers}>
        <div class="calendar-pickers">
          <select
            aria-label="Month"
            disabled={props.disabled}
            value={String(snapshot().month)}
            onChange={event => pick(Number(event.currentTarget.value), state.year)}
          >
            <For each={snapshot().monthOptions}>{option => (
              <option value={String(option.value)} selected={option.value === snapshot().month}>
                {option.label}
              </option>
            )}</For>
          </select>
          <input
            type="number"
            aria-label="Year"
            min={1}
            max={snapshot().yearsInEra}
            value={String(snapshot().year)}
            disabled={props.disabled}
            onChange={event => pick(state.month, Number(event.currentTarget.value))}
          />
        </div>
      </Show>

      <div class="calendar-months">
        <For each={snapshot().monthKeys}>{monthKey => {
          const month = createMemo<CalendarMonth>(prev => snapshot().monthMap.get(monthKey) ?? prev!)
          const cellMap = createMemo(() => {
            const map = new Map<string, CalendarCell>()
            for (const week of month().weeks) {
              for (const day of week) map.set(day.value, day)
            }
            return map
          })
          const weekIndices = createMemo(() => month().weeks.map((_, index) => index))
          return (
            <table class="calendar-grid" role="grid" aria-label={month().title} aria-readonly={props.readOnly ? 'true' : undefined}>
              <thead>
                <tr>
                  <For each={weekdayIndices}>{index => {
                    const weekday = createMemo(() => month().weekdays[index]!)
                    return <th scope="col" abbr={weekday().long}>{weekday().short}</th>
                  }}</For>
                </tr>
              </thead>
              <tbody>
                <For each={weekIndices()}>{weekIndex => {
                  const dayKeys = createMemo(() => (month().weeks[weekIndex] ?? []).map(day => day.value))
                  return (
                    <tr>
                      <For each={dayKeys()}>{dayKey => {
                        const day = createMemo<CalendarCell>(prev => cellMap().get(dayKey) ?? prev!)
                        return (
                          <td aria-selected={day().selected ? 'true' : undefined}>
                            <button
                              type="button"
                              class="calendar-day"
                              data-date={day().value}
                              tabindex={day().focused && !day().disabled ? 0 : -1}
                              disabled={day().disabled}
                              aria-disabled={day().disabled || day().unavailable ? 'true' : undefined}
                              aria-label={day().label}
                              aria-current={day().today ? 'date' : undefined}
                              data-selected={day().selected ? 'true' : undefined}
                              data-today={day().today ? 'true' : undefined}
                              data-outside={day().outside ? 'true' : undefined}
                              data-unavailable={day().unavailable ? 'true' : undefined}
                              onClick={() => select(day().value)}
                            >
                              {day().text}
                            </button>
                          </td>
                        )
                      }}</For>
                    </tr>
                  )
                }}</For>
              </tbody>
            </table>
          )
        }}</For>
      </div>

      <Show when={props.errorMessage || props.description}>
        <p id={helperId} class="calendar-helper" data-invalid={props.errorMessage ? '' : undefined}>
          {props.errorMessage || props.description}
        </p>
      </Show>
    </div>
  )
}
