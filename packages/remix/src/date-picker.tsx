import { on, ref } from '@remix-run/component'
import type { Handle } from '@remix-run/component'
import { calendarDate, currentDate, DateFieldState } from '@umstack/core'
import type { DayOfWeek } from '@umstack/core'
import { DateInput } from './date-input.js'
import type { DateInputSetup, DateInputProps } from './date-input.js'
import { Calendar } from './calendar.js'
import '@umstack/core/css/date-picker'

export interface DatePickerSetup extends DateInputSetup {}
export interface DatePickerProps extends DateInputProps {
  firstDayOfWeek?: DayOfWeek
  visibleMonths?: number
  fixedWeeks?: boolean
  showMonthAndYearPickers?: boolean
}

export function DatePicker(handle: Handle<DatePickerProps & { setup?: DatePickerSetup }>) {
  const setup = handle.props.setup ?? {}

  let props: DatePickerProps = {}
  let value = ''
  let initialized = false
  let open = false
  let calendarFocus = ''
  let root: HTMLDivElement | undefined
  let popover: HTMLDivElement | undefined
  let trigger: HTMLButtonElement | undefined
  const id = `${handle.id}-date-picker`
  const resolvedValue = () => props.value ?? value
  const change = (next: string) => {
    if (props.value === undefined) value = next
    if (!next) close(false)
    props.onValueChange?.(next)
    void handle.update()
  }
  const close = (restoreFocus: boolean) => {
    if (!open) return
    open = false
    popover?.hidePopover()
    if (restoreFocus) trigger?.focus()
    void handle.update()
  }
  const show = () => {
    if (open || props.disabled || props.readOnly) return
    calendarFocus = calendarDate(resolvedValue())?.toString() ?? calendarDate(props.min)?.toString() ?? currentDate().toString()
    open = true
    void handle.update()
    handle.queueTask(() => {
      if (!popover || !open) return
      popover.showPopover()
      popover.querySelector<HTMLButtonElement>('[data-date][tabindex="0"]')?.focus()
    })
  }
  const rootRef = ref((node: HTMLDivElement, signal) => {
    root = node
    const form = node.closest('form')
    form?.addEventListener('reset', event => setTimeout(() => {
      if (event.defaultPrevented || signal.aborted) return
      value = props.defaultValue ?? ''
      close(false)
      void handle.update()
    }, 0), { signal })
    signal.addEventListener('abort', () => { root = undefined; open = false }, { once: true })
  })
  const fieldRef = ref((node: HTMLDivElement) => node.querySelector<HTMLElement>('.date-picker-field-wrapper')?.style.setProperty('anchor-name', `--${id}-anchor`))
  const popoverRef = ref((node: HTMLDivElement, signal) => {
    popover = node
    signal.addEventListener('abort', () => { popover = undefined }, { once: true })
  })
  const triggerRef = ref((node: HTMLButtonElement, signal) => {
    trigger = node
    signal.addEventListener('abort', () => { trigger = undefined }, { once: true })
  })

  return () => {
    const next = handle.props

    props = next
    if (!initialized) { value = props.defaultValue ?? ''; initialized = true }
    if ((props.disabled || props.readOnly) && open) handle.queueTask(() => close(false))
    const selected = calendarDate(resolvedValue())?.toString() ?? ''
    return (
      <div class="date-picker" mix={[rootRef, on('keydown', event => {
        if (event.altKey && event.key === 'ArrowDown' || event.key === 'F4') { event.preventDefault(); show() }
      }), on('focusout', event => {
        if (event.relatedTarget instanceof Node && root?.contains(event.relatedTarget)) return
        queueMicrotask(() => {
          if (open && root && !root.contains(document.activeElement)) close(false)
        })
      })]}>
        <DateInput setup={setup} {...props} value={resolvedValue()} onValueChange={change}
          mix={[fieldRef, ...(Array.isArray(props.mix) ? props.mix : props.mix ? [props.mix] : [])]}
          endContent={<>{props.endContent}<button type="button" class="date-picker-selector-button" aria-label="Open calendar"
            aria-haspopup="dialog" aria-controls={`${id}-popover`} aria-expanded={open} disabled={props.disabled || props.readOnly}
            mix={[triggerRef, on('click', () => open ? close(true) : show())]}>
            <svg class="date-picker-selector-icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M8 2v5m8-5v5M3 10h18M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Z" />
            </svg>
          </button></>} />
        <div id={`${id}-popover`} class="date-picker-popover" popover="auto" role="dialog" aria-label={props.label ? `${props.label} calendar` : 'Choose date'}
          style={{ 'position-anchor': `--${id}-anchor` }} mix={[popoverRef, on('toggle', event => {
            const nextOpen = (event as ToggleEvent).newState === 'open'
            if (open !== nextOpen) { open = nextOpen; void handle.update() }
          }), on('keydown', event => {
            if (event.key === 'Escape') { event.preventDefault(); event.stopPropagation(); close(true) }
          })]}>
          <Calendar value={selected} focusedValue={calendarFocus || undefined} locale={props.locale} calendar={props.calendar}
            min={props.min} max={props.max} disabled={props.disabled} readOnly={props.readOnly} color={setup.color}
            unavailableDates={props.unavailableDates} isDateUnavailable={props.isDateUnavailable}
            firstDayOfWeek={props.firstDayOfWeek} visibleMonths={props.visibleMonths} fixedWeeks={props.fixedWeeks}
            showMonthAndYearPickers={props.showMonthAndYearPickers}
            onFocusChange={next => { calendarFocus = next; void handle.update() }}
            onValueChange={next => {
              const state = new DateFieldState({ ...props, value: resolvedValue() })
              const selectedValue = state.setDate(next)
              if (selectedValue !== undefined) { change(selectedValue); close(true) }
            }} />
          <button type="button" class="date-picker-close-calendar" mix={[on('click', () => close(true))]}>Close calendar</button>
        </div>
      </div>
    )
  }
}
