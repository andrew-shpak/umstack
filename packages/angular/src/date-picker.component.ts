import '@umstack/core/css/date-picker'
import {
  Component,
  input,
  model,
  output,
  signal,
  computed,
  viewChild,
  afterNextRender,
  ElementRef,
  ChangeDetectionStrategy,
} from '@angular/core'

import type { InputVariant, SemanticColor, Size, Radius, LabelPlacement } from '@umstack/core'

let datePickerCounter = 0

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
        <label class="date-picker-label">{{ label() }}</label>
      }
      <div class="date-picker-main-wrapper">
        <div class="date-picker-field-wrapper" [style]="'anchor-name: ' + anchorName">
          @if (label() && labelPlacement() === 'inside') {
            <label class="date-picker-label">{{ label() }}</label>
          }
          <div class="date-picker-field">
            <input type="hidden" [name]="name()" [value]="value()" />
            <input
              #inputEl
              class="date-picker-input"
              type="text"
              [value]="value()"
              [placeholder]="placeholder()"
              [disabled]="disabled()"
              readonly
              [required]="required()"
              autocomplete="off"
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
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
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
              aria-haspopup="dialog"
              tabindex="-1"
              [disabled]="disabled()"
              (click)="toggleOpen()"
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
          <div class="date-picker-helper">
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

  valueChange = output<string>()

  private popoverElRef = viewChild<ElementRef<HTMLElement>>('popoverEl')
  private inputElRef = viewChild<ElementRef<HTMLInputElement>>('inputEl')

  isOpen = signal(false)
  displayedMonth = signal(getMonthStart(new Date()))

  readonly popoverId: string
  readonly anchorName: string

  selectedDate = computed(() => parseDateValue(this.value()))
  minDate = computed(() => parseDateValue(this.min()))
  maxDate = computed(() => parseDateValue(this.max()))
  monthTitle = computed(() => getMonthTitle(this.displayedMonth()))
  weekdays = computed(() => this.isOpen() ? getWeekdayLabels() : [])
  calendarDays = computed(() =>
    this.isOpen() ? getCalendarDays(this.displayedMonth(), this.selectedDate(), this.minDate(), this.maxDate()) : []
  )

  constructor() {
    const count = datePickerCounter++
    this.popoverId = `um-date-picker-popover-${count}`
    this.anchorName = `--date-picker-anchor-${count}`

    afterNextRender(() => {
      const dv = this.defaultValue()
      if (dv && !this.value()) {
        this.value.set(dv)
        const p = parseDateValue(dv)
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
      const p = parseDateValue(this.value())
      this.displayedMonth.set(getMonthStart(p ?? new Date()))
      this.isOpen.set(true)
      this.syncPopover(true)
    }
  }

  selectDate(date: Date) {
    const val = formatDateValue(date)
    this.value.set(val)
    this.displayedMonth.set(getMonthStart(date))
    this.isOpen.set(false)
    this.syncPopover(false)
    this.inputElRef()?.nativeElement?.focus({ preventScroll: true })
    this.valueChange.emit(val)
  }

  clearDate() {
    this.value.set('')
    this.isOpen.set(false)
    this.syncPopover(false)
    this.valueChange.emit('')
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
    this.displayedMonth.set(addMonths(this.displayedMonth(), -1))
  }

  nextMonth() {
    this.displayedMonth.set(addMonths(this.displayedMonth(), 1))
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
