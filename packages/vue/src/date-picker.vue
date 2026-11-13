<script setup lang="ts">
import '@umstack/core/css/date-picker'
import { ref, computed, watch, useId } from 'vue'
import { xIcon } from '@umstack/core'
import type { InputVariant, SemanticColor, Size, Radius, LabelPlacement } from '@umstack/core'

interface CalendarDay {
  date: Date
  label: string
  selected: boolean
  today: boolean
  outside: boolean
  disabled: boolean
}

const props = withDefaults(defineProps<{
  variant?: InputVariant
  color?: SemanticColor
  size?: Size
  radius?: Radius
  labelPlacement?: LabelPlacement
  name?: string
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
}>(), {
  labelPlacement: 'outside',
  placeholder: 'YYYY-MM-DD',
})

const value = defineModel<string>('value', { default: '' })
const emit = defineEmits<{
  valueChange: [value: string]
}>()

const autoId = useId()
const popoverId = `date-picker-popover-${autoId}`
const anchorName = `--date-picker-anchor-${autoId}`

const wrapperRef = ref<HTMLElement | null>(null)
const popoverRef = ref<HTMLElement | null>(null)
const inputRef = ref<HTMLInputElement | null>(null)
const isOpen = ref(false)

function padDatePart(v: number) { return String(v).padStart(2, '0') }
function formatDateValue(d: Date) {
  return `${d.getFullYear()}-${padDatePart(d.getMonth() + 1)}-${padDatePart(d.getDate())}`
}
function parseDateValue(v?: string): Date | undefined {
  if (!v || !/^\d{4}-\d{2}-\d{2}$/.test(v)) return undefined
  const [y, m, d] = v.split('-').map(Number)
  const p = new Date(y, m - 1, d)
  return p.getFullYear() === y && p.getMonth() === m - 1 && p.getDate() === d ? p : undefined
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
      date, label: String(date.getDate()),
      selected: sel ? isSameDay(date, sel) : false,
      today: isSameDay(date, today), outside: date.getMonth() !== month.getMonth(),
      disabled: (minD ? date.getTime() < minD.getTime() : false) || (maxD ? date.getTime() > maxD.getTime() : false),
    }
  })
}

const displayedMonth = ref(getMonthStart(parseDateValue(value.value) ?? new Date()))

// Initialize from defaultValue
if (props.defaultValue && !value.value) {
  value.value = props.defaultValue
}

const selectedDate = computed(() => parseDateValue(value.value))
const minDate = computed(() => parseDateValue(props.min))
const maxDate = computed(() => parseDateValue(props.max))
const isInvalid = computed(() => props.errorMessage != null && props.errorMessage !== '')
const isInside = computed(() => props.labelPlacement === 'inside')
const weekdayLabels = computed(() => isOpen.value ? getWeekdayLabels() : [])
const calendarDays = computed(() => isOpen.value ? getCalendarDays(displayedMonth.value, selectedDate.value, minDate.value, maxDate.value) : [])

function syncPopover(show: boolean) {
  const el = popoverRef.value
  if (!el) return
  try {
    if (show && !el.matches(':popover-open')) el.showPopover()
    else if (!show && el.matches(':popover-open')) el.hidePopover()
  } catch {}
}

function toggleOpen() {
  if (props.disabled) return
  if (isOpen.value) {
    isOpen.value = false
    syncPopover(false)
  } else {
    const p = parseDateValue(value.value)
    displayedMonth.value = getMonthStart(p ?? new Date())
    isOpen.value = true
    syncPopover(true)
  }
}

function selectDate(date: Date) {
  const val = formatDateValue(date)
  value.value = val
  displayedMonth.value = getMonthStart(date)
  isOpen.value = false
  syncPopover(false)
  inputRef.value?.focus({ preventScroll: true })
  emit('valueChange', val)
}

function clearDate() {
  value.value = ''
  isOpen.value = false
  syncPopover(false)
  emit('valueChange', '')
}

function handleFocusOut() {
  requestAnimationFrame(() => {
    if (wrapperRef.value && !wrapperRef.value.contains(document.activeElement)) {
      isOpen.value = false
      syncPopover(false)
    }
  })
}

function prevMonth() { displayedMonth.value = addMonths(displayedMonth.value, -1) }
function nextMonth() { displayedMonth.value = addMonths(displayedMonth.value, 1) }
</script>

<template>
  <div
    ref="wrapperRef"
    class="date-picker-wrapper"
    :data-variant="variant"
    :data-color="color"
    :data-size="size"
    :data-radius="radius"
    :data-label-placement="labelPlacement"
    :data-open="isOpen ? 'true' : undefined"
    :data-disabled="disabled ? 'true' : undefined"
    :data-required="required ? 'true' : undefined"
    :data-invalid="isInvalid ? 'true' : undefined"
    :data-has-value="value ? 'true' : undefined"
    :data-full-width="fullWidth ? 'true' : undefined"
    @focusout="handleFocusOut"
  >
    <label v-if="label && !isInside" class="date-picker-label">{{ label }}</label>
    <div class="date-picker-main-wrapper">
      <div class="date-picker-field-wrapper" :style="{ anchorName }">
        <label v-if="label && isInside" class="date-picker-label">{{ label }}</label>
        <div class="date-picker-field">
          <input type="hidden" :name="name" :value="value" />
          <input
            ref="inputRef"
            class="date-picker-input"
            type="text"
            :value="value"
            :placeholder="placeholder"
            :disabled="disabled"
            readonly
            :required="required"
            autocomplete="off"
            :aria-invalid="isInvalid || undefined"
            @click="toggleOpen"
          />
          <span v-if="clearable && !disabled" data-slot="clearButton">
            <button
              type="button"
              class="date-picker-clear-btn"
              aria-label="Clear date"
              tabindex="-1"
              @mousedown.prevent.stop
              @click.stop="clearDate"
            >
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path :d="xIcon" />
              </svg>
            </button>
          </span>
          <button
            type="button"
            class="date-picker-selector-button"
            aria-label="Open calendar"
            :aria-controls="popoverId"
            aria-haspopup="dialog"
            tabindex="-1"
            :disabled="disabled"
            @click="toggleOpen"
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
        ref="popoverRef"
        :id="popoverId"
        class="date-picker-popover"
        popover="manual"
        role="dialog"
        :style="{ positionAnchor: anchorName }"
      >
        <div class="date-picker-calendar">
          <div class="date-picker-calendar-content">
            <div class="date-picker-calendar-header">
              <div class="date-picker-calendar-title">{{ getMonthTitle(displayedMonth) }}</div>
              <div class="date-picker-calendar-nav">
                <button type="button" class="date-picker-calendar-nav-button" aria-label="Previous month" @click="prevMonth">&#8249;</button>
                <button type="button" class="date-picker-calendar-nav-button" aria-label="Next month" @click="nextMonth">&#8250;</button>
              </div>
            </div>
            <div class="date-picker-calendar-grid">
              <div v-for="(wd, i) in weekdayLabels" :key="`wd-${i}`" class="date-picker-calendar-weekday">{{ wd }}</div>
              <button
                v-for="day in calendarDays"
                :key="formatDateValue(day.date)"
                type="button"
                class="date-picker-calendar-day"
                :data-selected="day.selected ? 'true' : undefined"
                :data-today="day.today ? 'true' : undefined"
                :data-outside="day.outside ? 'true' : undefined"
                :data-disabled="day.disabled ? 'true' : undefined"
                :disabled="day.disabled || disabled"
                :aria-label="formatDateValue(day.date)"
                @click="selectDate(day.date)"
              >
                {{ day.label }}
              </button>
            </div>
          </div>
        </div>
      </div>

      <div v-if="errorMessage || description" class="date-picker-helper">
        <span v-if="errorMessage" class="date-picker-error">{{ errorMessage }}</span>
        <span v-else-if="description" class="date-picker-description">{{ description }}</span>
      </div>
    </div>
  </div>
</template>
