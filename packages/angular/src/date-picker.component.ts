import '@umstack/core/css/date-picker'
import {
  Component,
  input,
  model,
  type OutputRef,
  signal,
  computed,
  viewChild,
  afterNextRender,
  ElementRef,
  ChangeDetectionStrategy,
} from '@angular/core'

import {
  addDatePickerMonths,
  formatDatePickerValue,
  getDatePickerDays,
  getDatePickerMonthTitle,
  getDatePickerWeekdayLabels,
  getMonthStart,
  parseDatePickerValue,
} from '@umstack/core'
import type { InputVariant, SemanticColor, Size, Radius, LabelPlacement } from '@umstack/core'

let datePickerCounter = 0

@Component({
  selector: 'um-date-picker',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  styles: [`:host { display: contents; }`],
  template: `
    <div
      class="date-picker-wrapper"
      [attr.data-variant]="variant()"
      [attr.data-color]="color()"
      [attr.data-size]="size()"
      [attr.data-radius]="radius()"
      [attr.data-label-placement]="labelPlacement()"
      [attr.data-open]="isOpen() ? 'true' : null"
      [attr.data-disabled]="disabled() ? 'true' : null"
      [attr.data-required]="required() ? 'true' : null"
      [attr.data-invalid]="errorMessage() ? 'true' : null"
      [attr.data-has-value]="value() ? 'true' : null"
      [attr.data-full-width]="fullWidth() ? 'true' : null"
      (focusout)="handleFocusOut($event)"
    >
      @if (label() && labelPlacement() !== 'inside') {
        <label class="date-picker-label" [for]="inputId">{{ label() }}</label>
      }
      <div class="date-picker-main-wrapper">
        <div class="date-picker-field-wrapper" [style]="'anchor-name: ' + anchorName">
          @if (label() && labelPlacement() === 'inside') {
            <label class="date-picker-label" [for]="inputId">{{ label() }}</label>
          }
          <div class="date-picker-field">
            <input type="hidden" [name]="name()" [value]="value()" />
            <input
              #inputEl
              [id]="inputId"
              class="date-picker-input"
              type="text"
              [value]="value()"
              [placeholder]="placeholder()"
              [disabled]="disabled()"
              readonly
              [required]="required()"
              autocomplete="off"
              [attr.aria-describedby]="(errorMessage() || description()) ? helperId : null"
              [attr.aria-invalid]="errorMessage() ? true : null"
              (click)="toggleOpen()"
            />
            @if (clearable() && !disabled()) {
              <span data-slot="clearButton">
                <button
                  type="button"
                  class="date-picker-clear-btn"
                  aria-label="Clear date"
                  tabindex="-1"
                  (mousedown)="$event.preventDefault(); $event.stopPropagation()"
                  (click)="$event.stopPropagation(); clearDate()"
                >
                  <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <line x1="18" y1="6" x2="6" y2="18" />
                    <line x1="6" y1="6" x2="18" y2="18" />
                  </svg>
                </button>
              </span>
            }
            <button
              type="button"
              class="date-picker-selector-button"
              aria-label="Open calendar"
              [attr.aria-controls]="popoverId"
              [attr.aria-expanded]="isOpen() ? 'true' : 'false'"
              aria-haspopup="dialog"
              tabindex="-1"
              [disabled]="disabled()"
              (click)="toggleOpen()"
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
          #popoverEl
          [id]="popoverId"
          class="date-picker-popover"
          popover="manual"
          role="dialog"
          [style]="'position-anchor: ' + anchorName"
        >
          <div class="date-picker-calendar">
            <div class="date-picker-calendar-content">
              <div class="date-picker-calendar-header">
                <div class="date-picker-calendar-title">{{ monthTitle() }}</div>
                <div class="date-picker-calendar-nav">
                  <button type="button" class="date-picker-calendar-nav-button" aria-label="Previous month" (click)="prevMonth()">&#8249;</button>
                  <button type="button" class="date-picker-calendar-nav-button" aria-label="Next month" (click)="nextMonth()">&#8250;</button>
                </div>
              </div>
              <div class="date-picker-calendar-grid">
                @for (wd of weekdays(); track wd) {
                  <div class="date-picker-calendar-weekday">{{ wd }}</div>
                }
                @for (day of calendarDays(); track day.key) {
                  <button
                    type="button"
                    class="date-picker-calendar-day"
                    [attr.data-selected]="day.selected ? 'true' : null"
                    [attr.data-today]="day.today ? 'true' : null"
                    [attr.data-outside]="day.outside ? 'true' : null"
                    [attr.data-disabled]="day.disabled ? 'true' : null"
                    [disabled]="day.disabled || disabled()"
                    [attr.aria-label]="day.key"
                    (click)="selectDate(day.date)"
                  >
                    {{ day.label }}
                  </button>
                }
              </div>
            </div>
          </div>
        </div>

        @if (errorMessage() || description()) {
          <div class="date-picker-helper" [id]="helperId">
            @if (errorMessage()) {
              <span class="date-picker-error">{{ errorMessage() }}</span>
            } @else if (description()) {
              <span class="date-picker-description">{{ description() }}</span>
            }
          </div>
        }
      </div>
    </div>
  `,
})
export class UmDatePicker {
  variant = input<InputVariant>()
  color = input<SemanticColor>()
  size = input<Size>()
  radius = input<Radius>()
  labelPlacement = input<LabelPlacement>('outside')
  name = input<string>()
  label = input<string>()
  placeholder = input<string>('YYYY-MM-DD')
  description = input<string>()
  errorMessage = input<string>()
  value = model<string>('')
  defaultValue = input<string>()
  min = input<string>()
  max = input<string>()
  disabled = input(false)
  required = input(false)
  clearable = input(false)
  fullWidth = input(false)

  readonly valueChange: OutputRef<string> = this.value

  private popoverElRef = viewChild<ElementRef<HTMLElement>>('popoverEl')
  private inputElRef = viewChild<ElementRef<HTMLInputElement>>('inputEl')

  isOpen = signal(false)
  displayedMonth = signal(getMonthStart(new Date()))

  readonly inputId: string
  readonly helperId: string
  readonly popoverId: string
  readonly anchorName: string

  selectedDate = computed(() => parseDatePickerValue(this.value()))
  minDate = computed(() => parseDatePickerValue(this.min()))
  maxDate = computed(() => parseDatePickerValue(this.max()))
  monthTitle = computed(() => getDatePickerMonthTitle(this.displayedMonth()))
  weekdays = computed(() => this.isOpen() ? getDatePickerWeekdayLabels() : [])
  calendarDays = computed(() =>
    this.isOpen() ? getDatePickerDays(this.displayedMonth(), this.selectedDate(), this.minDate(), this.maxDate()) : []
  )

  constructor() {
    const count = datePickerCounter++
    this.inputId = `um-date-picker-input-${count}`
    this.helperId = `um-date-picker-helper-${count}`
    this.popoverId = `um-date-picker-popover-${count}`
    this.anchorName = `--date-picker-anchor-${count}`

    afterNextRender(() => {
      const dv = this.defaultValue()
      if (dv && !this.value()) {
        this.value.set(dv)
        const p = parseDatePickerValue(dv)
        if (p) this.displayedMonth.set(getMonthStart(p))
      }
    })
  }

  toggleOpen() {
    if (this.disabled()) return
    if (this.isOpen()) {
      this.isOpen.set(false)
      this.syncPopover(false)
    } else {
      const p = parseDatePickerValue(this.value())
      this.displayedMonth.set(getMonthStart(p ?? new Date()))
      this.isOpen.set(true)
      this.syncPopover(true)
    }
  }

  selectDate(date: Date) {
    const val = formatDatePickerValue(date)
    this.displayedMonth.set(getMonthStart(date))
    this.isOpen.set(false)
    this.syncPopover(false)
    this.inputElRef()?.nativeElement?.focus({ preventScroll: true })
    this.value.set(val)
  }

  clearDate() {
    this.isOpen.set(false)
    this.syncPopover(false)
    this.value.set('')
  }

  handleFocusOut(e: FocusEvent) {
    const wrapper = (e.currentTarget as HTMLElement)
    requestAnimationFrame(() => {
      if (!wrapper.contains(document.activeElement)) {
        this.isOpen.set(false)
        this.syncPopover(false)
      }
    })
  }

  prevMonth() {
    this.displayedMonth.set(addDatePickerMonths(this.displayedMonth(), -1))
  }

  nextMonth() {
    this.displayedMonth.set(addDatePickerMonths(this.displayedMonth(), 1))
  }

  private syncPopover(show: boolean) {
    const el = this.popoverElRef()?.nativeElement
    if (!el) return
    try {
      if (show && !el.matches(':popover-open')) el.showPopover()
      else if (!show && el.matches(':popover-open')) el.hidePopover()
    } catch {}
  }
}
