import { on, ref } from '@remix-run/component'
import type { Handle, MixValue } from '@remix-run/component'
import { CalendarState, cls } from '@umstack/core'
import type { CalendarOptions, SemanticColor } from '@umstack/core'
import '@umstack/core/css/calendar'

export interface CalendarProps extends CalendarOptions {
  label?: string
  color?: SemanticColor
  description?: string
  errorMessage?: string
  showMonthAndYearPickers?: boolean
  onValueChange?: (value: string) => void
  onFocusChange?: (value: string) => void
  class?: string
  mix?: MixValue<HTMLDivElement>
}

export function Calendar(handle: Handle<CalendarProps>) {
  const helperId = `${handle.id}-calendar-helper`
  let state: CalendarState | undefined
  let props: CalendarProps = {}
  let root: HTMLDivElement | undefined
  const bind = ref((node: HTMLDivElement, signal) => {
    root = node
    signal.addEventListener('abort', () => { root = undefined }, { once: true })
  })
  const update = (focus = false) => {
    void handle.update()
    if (focus) handle.queueTask(() => root?.querySelector<HTMLButtonElement>('[data-date][tabindex="0"]')?.focus())
  }
  const notifyFocus = () => props.onFocusChange?.(state!.focusedValue)
  const select = (value: string) => {
    const selected = state!.select(value)
    if (selected !== undefined) {
      props.onValueChange?.(selected)
      update(!!root?.contains(document.activeElement))
    }
  }
  const page = (direction: -1 | 1) => { state!.page(direction); notifyFocus(); update() }
  const pick = (month: number, year: number) => { state!.setMonthYear(month, year); notifyFocus(); update() }

  return () => {
    const next = handle.props

    props = next
    if (!state) state = new CalendarState(props)
    else state.sync(props)
    const months = state.months
    const helper = props.errorMessage || props.description
    return (
      <div class={cls('calendar', props.class)} role="group" aria-label={props.label || 'Calendar'} aria-describedby={helper ? helperId : undefined} aria-disabled={!!props.disabled} data-color={props.color || 'primary'}
        mix={[bind, on('keydown', event => {
          if (!(event.target instanceof HTMLElement) || !event.target.hasAttribute('data-date')) return
          if (state!.key(event.key, event.shiftKey, getComputedStyle(event.currentTarget).direction === 'rtl')) {
            event.preventDefault(); notifyFocus(); update(true)
          }
        }), on('focusin', event => {
          const value = (event.target as HTMLElement).dataset.date
          if (value && value !== state!.focusedValue) {
            state!.focus(value)
            for (const button of root!.querySelectorAll<HTMLButtonElement>('[data-date]')) button.tabIndex = button === event.target ? 0 : -1
            notifyFocus()
          }
        }), ...(Array.isArray(props.mix) ? props.mix : props.mix ? [props.mix] : [])]}>
        <div class="calendar-header">
          <button type="button" class="calendar-nav-button" aria-label="Previous month" disabled={state.previousDisabled} mix={[on('click', () => page(-1))]}>‹</button>
          <div class="calendar-title" aria-live="polite" aria-atomic="true">{months.map(month => month.title).join(' – ')}</div>
          <button type="button" class="calendar-nav-button" aria-label="Next month" disabled={state.nextDisabled} mix={[on('click', () => page(1))]}>›</button>
        </div>
        {props.showMonthAndYearPickers && <div class="calendar-pickers">
          <select aria-label="Month" disabled={props.disabled} value={String(state.month)} mix={[on('change', event => pick(Number(event.currentTarget.value), state!.year))]}>
            {Array.from({ length: state.monthsInYear }, (_, index) => <option value={String(index + 1)}>{state!.monthLabel(index + 1)}</option>)}
          </select>
          <input type="number" aria-label="Year" min={1} max={state.yearsInEra} value={String(state.year)} disabled={props.disabled}
            mix={[on('change', event => pick(state!.month, Number(event.currentTarget.value)))]} />
        </div>}
        <div class="calendar-months">{months.map(month => (
          <table key={month.value} class="calendar-grid" role="grid" aria-label={month.title} aria-readonly={!!props.readOnly}>
            <thead><tr>{month.weekdays.map((weekday, index) => <th key={index} scope="col" abbr={weekday.long}>{weekday.short}</th>)}</tr></thead>
            <tbody>{month.weeks.map((week, index) => <tr key={index}>{week.map(day => (
              <td key={day.value} aria-selected={day.selected}>
                <button type="button" class="calendar-day" data-date={day.value} tabindex={day.focused && !day.disabled ? 0 : -1}
                  disabled={day.disabled} aria-disabled={day.disabled || day.unavailable} aria-label={day.label} aria-current={day.today ? 'date' : undefined}
                  data-selected={day.selected ? 'true' : undefined} data-today={day.today ? 'true' : undefined}
                  data-outside={day.outside ? 'true' : undefined} data-unavailable={day.unavailable ? 'true' : undefined}
                  mix={[on('click', () => select(day.value))]}>{day.text}</button>
              </td>
            ))}</tr>)}</tbody>
          </table>
        ))}</div>
        {helper && <p id={helperId} class="calendar-helper" data-invalid={props.errorMessage ? '' : undefined}>{helper}</p>}
      </div>
    )
  }
}
