import '@umstack/core/css/calendar'
import {
  afterRenderEffect,
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core'
import { CalendarState, cls } from '@umstack/core'
import type {
  CalendarCell,
  CalendarIdentifier,
  CalendarMonth,
  CalendarOptions,
  DayOfWeek,
  SemanticColor,
} from '@umstack/core'

export type { CalendarCell, CalendarIdentifier, CalendarMonth, CalendarOptions, DayOfWeek }

let nextCalendarId = 0

@Component({
  selector: 'um-calendar',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { style: 'display: contents' },
  template: `
    <div
      #rootEl
      [class]="cls('calendar', class())"
      role="group"
      [attr.aria-label]="label() || 'Calendar'"
      [attr.aria-describedby]="errorMessage() || description() ? helperId : null"
      [attr.aria-disabled]="disabled() ? 'true' : 'false'"
      [attr.data-color]="color() || 'primary'"
      (keydown)="onKeydown($event)"
      (focusin)="onFocusIn($event)"
    >
      <div class="calendar-header">
        <button
          type="button"
          class="calendar-nav-button"
          aria-label="Previous month"
          [disabled]="view().previousDisabled"
          (click)="page(-1)"
        >‹</button>
        <div class="calendar-title" aria-live="polite" aria-atomic="true">{{ view().title }}</div>
        <button
          type="button"
          class="calendar-nav-button"
          aria-label="Next month"
          [disabled]="view().nextDisabled"
          (click)="page(1)"
        >›</button>
      </div>
      @if (showMonthAndYearPickers()) {
        <div class="calendar-pickers">
          <select
            aria-label="Month"
            [disabled]="disabled() ?? false"
            [value]="view().month"
            (change)="onMonthChange($event)"
          >
            @for (option of view().monthOptions; track option.value) {
              <option [value]="option.value" [selected]="option.value === view().month">{{ option.label }}</option>
            }
          </select>
          <input
            type="number"
            aria-label="Year"
            min="1"
            [max]="view().yearsInEra"
            [value]="view().year"
            [disabled]="disabled() ?? false"
            (change)="onYearChange($event)"
          />
        </div>
      }
      <div class="calendar-months">
        @for (month of view().months; track month.value) {
          <table
            class="calendar-grid"
            role="grid"
            [attr.aria-label]="month.title"
            [attr.aria-readonly]="readOnly() ? 'true' : null"
          >
            <thead>
              <tr>
                @for (weekday of month.weekdays; track $index) {
                  <th scope="col" [attr.abbr]="weekday.long">{{ weekday.short }}</th>
                }
              </tr>
            </thead>
            <tbody>
              @for (week of month.weeks; track $index) {
                <tr>
                  @for (day of week; track day.value) {
                    <td [attr.aria-selected]="day.selected ? 'true' : 'false'">
                      <button
                        type="button"
                        class="calendar-day"
                        [attr.data-date]="day.value"
                        [attr.tabindex]="day.focused && !day.disabled ? 0 : -1"
                        [disabled]="day.disabled"
                        [attr.aria-disabled]="day.disabled || day.unavailable ? 'true' : 'false'"
                        [attr.aria-label]="day.label"
                        [attr.aria-current]="day.today ? 'date' : null"
                        [attr.data-selected]="day.selected ? 'true' : null"
                        [attr.data-today]="day.today ? 'true' : null"
                        [attr.data-outside]="day.outside ? 'true' : null"
                        [attr.data-unavailable]="day.unavailable ? 'true' : null"
                        (click)="select(day.value)"
                      >{{ day.text }}</button>
                    </td>
                  }
                </tr>
              }
            </tbody>
          </table>
        }
      </div>
      @if (errorMessage() || description()) {
        <p [id]="helperId" class="calendar-helper" [attr.data-invalid]="errorMessage() ? '' : null">{{ errorMessage() || description() }}</p>
      }
    </div>
  `,
})
export class UmCalendar {
  readonly value = input<string | undefined>(undefined)
  readonly defaultValue = input<string | undefined>(undefined)
  readonly focusedValue = input<string | undefined>(undefined)
  readonly defaultFocusedValue = input<string | undefined>(undefined)
  readonly locale = input<string | undefined>(undefined)
  readonly calendar = input<CalendarIdentifier | undefined>(undefined)
  readonly firstDayOfWeek = input<DayOfWeek | undefined>(undefined)
  readonly visibleMonths = input<number | undefined>(undefined)
  readonly fixedWeeks = input<boolean | undefined>(undefined)
  readonly min = input<string | undefined>(undefined)
  readonly max = input<string | undefined>(undefined)
  readonly unavailableDates = input<readonly string[] | undefined>(undefined)
  readonly isDateUnavailable = input<((date: string) => boolean) | undefined>(undefined)
  readonly disabled = input<boolean | undefined>(undefined)
  readonly readOnly = input<boolean | undefined>(undefined)
  readonly label = input<string | undefined>(undefined)
  readonly color = input<SemanticColor | undefined>(undefined)
  readonly description = input<string | undefined>(undefined)
  readonly errorMessage = input<string | undefined>(undefined)
  readonly showMonthAndYearPickers = input<boolean | undefined>(undefined)
  readonly class = input<string | undefined>(undefined)

  readonly valueChange = output<string>()
  readonly focusChange = output<string>()

  protected readonly cls = cls
  protected readonly helperId = `um-calendar-${++nextCalendarId}-helper`
  private readonly rootEl = viewChild<ElementRef<HTMLElement>>('rootEl')
  private readonly version = signal(0)
  private state: CalendarState | undefined
  private pendingFocus = false

  private readonly options = computed<CalendarOptions>(() => ({
    value: this.value(),
    defaultValue: this.defaultValue(),
    focusedValue: this.focusedValue(),
    defaultFocusedValue: this.defaultFocusedValue(),
    locale: this.locale(),
    calendar: this.calendar(),
    firstDayOfWeek: this.firstDayOfWeek(),
    visibleMonths: this.visibleMonths(),
    fixedWeeks: this.fixedWeeks(),
    min: this.min(),
    max: this.max(),
    unavailableDates: this.unavailableDates(),
    isDateUnavailable: this.isDateUnavailable(),
    disabled: this.disabled(),
    readOnly: this.readOnly(),
  }))

  protected readonly view = computed(() => {
    this.version()
    const opts = this.options()
    if (!this.state) this.state = new CalendarState(opts)
    else this.state.sync(opts)
    const months = this.state.months
    return {
      months,
      title: months.map((m) => m.title).join(' – '),
      previousDisabled: this.state.previousDisabled,
      nextDisabled: this.state.nextDisabled,
      month: this.state.month,
      year: this.state.year,
      yearsInEra: this.state.yearsInEra,
      monthOptions: Array.from({ length: this.state.monthsInYear }, (_, index) => ({
        value: index + 1,
        label: this.state!.monthLabel(index + 1),
      })),
    }
  })

  constructor() {
    afterRenderEffect(() => {
      this.view()
      if (!this.pendingFocus) return
      this.pendingFocus = false
      this.rootEl()?.nativeElement.querySelector<HTMLButtonElement>('[data-date][tabindex="0"]')?.focus()
    })
  }

  protected select(value: string): void {
    const state = this.ensureState()
    const selected = state.select(value)
    if (selected === undefined) return
    const root = this.rootEl()?.nativeElement
    this.pendingFocus = Boolean(root?.contains(document.activeElement))
    this.version.update((v) => v + 1)
    this.valueChange.emit(selected)
  }

  protected page(direction: -1 | 1): void {
    const state = this.ensureState()
    state.page(direction)
    this.version.update((v) => v + 1)
    this.focusChange.emit(state.focusedValue)
  }

  protected onMonthChange(event: Event): void {
    const state = this.ensureState()
    const month = Number((event.target as HTMLSelectElement).value)
    state.setMonthYear(month, state.year)
    this.version.update((v) => v + 1)
    this.focusChange.emit(state.focusedValue)
  }

  protected onYearChange(event: Event): void {
    const state = this.ensureState()
    const year = Number((event.target as HTMLInputElement).value)
    state.setMonthYear(state.month, year)
    this.version.update((v) => v + 1)
    this.focusChange.emit(state.focusedValue)
  }

  protected onKeydown(event: KeyboardEvent): void {
    const target = event.target
    if (!(target instanceof HTMLElement) || !target.hasAttribute('data-date')) return
    const state = this.ensureState()
    const root = event.currentTarget as HTMLElement
    const rtl = typeof getComputedStyle !== 'undefined' && getComputedStyle(root).direction === 'rtl'
    if (state.key(event.key, event.shiftKey, rtl)) {
      event.preventDefault()
      this.pendingFocus = true
      this.version.update((v) => v + 1)
      this.focusChange.emit(state.focusedValue)
    }
  }

  protected onFocusIn(event: FocusEvent): void {
    const target = event.target as HTMLElement | null
    const value = target?.dataset?.['date']
    const state = this.state
    if (value && state && value !== state.focusedValue) {
      state.focus(value)
      const root = this.rootEl()?.nativeElement
      if (root) {
        for (const button of root.querySelectorAll<HTMLButtonElement>('[data-date]')) {
          button.tabIndex = button === target ? 0 : -1
        }
      }
      this.focusChange.emit(state.focusedValue)
    }
  }

  private ensureState(): CalendarState {
    if (!this.state) this.state = new CalendarState(this.options())
    return this.state
  }
}
