<script setup lang="ts">
import '@umstack/core/css/date-picker'
import { ref, computed, useId } from 'vue'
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

const props = withDefaults(defineProps<{
  ariaLabel?: string
  ariaLabelledby?: string
  ariaDescribedby?: string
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
const inputId = `date-picker-input-${autoId}`
const helperId = `date-picker-helper-${autoId}`
const popoverId = `date-picker-popover-${autoId}`
const anchorName = `--date-picker-anchor-${autoId}`

const wrapperRef = ref<HTMLElement | null>(null)
const popoverRef = ref<HTMLElement | null>(null)
const inputRef = ref<HTMLInputElement | null>(null)
const isOpen = ref(false)

const displayedMonth = ref(getMonthStart(parseDatePickerValue(value.value) ?? new Date()))

// Initialize from defaultValue
if (props.defaultValue && !value.value) {
  value.value = props.defaultValue
}

const selectedDate = computed(() => parseDatePickerValue(value.value))
const minDate = computed(() => parseDatePickerValue(props.min))
const maxDate = computed(() => parseDatePickerValue(props.max))
const isInvalid = computed(() => props.errorMessage != null && props.errorMessage !== '')
const isInside = computed(() => props.labelPlacement === 'inside')
const weekdayLabels = computed(() => isOpen.value ? getDatePickerWeekdayLabels() : [])
const calendarDays = computed(() => isOpen.value ? getDatePickerDays(displayedMonth.value, selectedDate.value, minDate.value, maxDate.value) : [])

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
    const p = parseDatePickerValue(value.value)
    displayedMonth.value = getMonthStart(p ?? new Date())
    isOpen.value = true
    syncPopover(true)
  }
}

function selectDate(date: Date) {
  const val = formatDatePickerValue(date)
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

function prevMonth() { displayedMonth.value = addDatePickerMonths(displayedMonth.value, -1) }
function nextMonth() { displayedMonth.value = addDatePickerMonths(displayedMonth.value, 1) }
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
    <label v-if="label && !isInside" class="date-picker-label" :for="inputId">{{ label }}</label>
    <div class="date-picker-main-wrapper">
      <div class="date-picker-field-wrapper" :style="{ anchorName }">
        <label v-if="label && isInside" class="date-picker-label" :for="inputId">{{ label }}</label>
        <div class="date-picker-field">
          <input type="hidden" :name="name" :value="value" />
          <input
            :id="inputId"
            ref="inputRef"
            class="date-picker-input"
            type="text"
            :value="value"
            :placeholder="placeholder"
            :disabled="disabled"
            readonly
            :required="required"
            autocomplete="off"
            :aria-label="ariaLabel"
            :aria-labelledby="ariaLabelledby"
            :aria-describedby="mergeAriaIds(ariaDescribedby, (errorMessage || description) ? helperId : undefined)"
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
              <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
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
              <div class="date-picker-calendar-title">{{ getDatePickerMonthTitle(displayedMonth) }}</div>
              <div class="date-picker-calendar-nav">
                <button type="button" class="date-picker-calendar-nav-button" aria-label="Previous month" @click="prevMonth">&#8249;</button>
                <button type="button" class="date-picker-calendar-nav-button" aria-label="Next month" @click="nextMonth">&#8250;</button>
              </div>
            </div>
            <div class="date-picker-calendar-grid">
              <div v-for="(wd, i) in weekdayLabels" :key="`wd-${i}`" class="date-picker-calendar-weekday">{{ wd }}</div>
              <button
                v-for="day in calendarDays"
                :key="day.key"
                type="button"
                class="date-picker-calendar-day"
                :data-selected="day.selected ? 'true' : undefined"
                :data-today="day.today ? 'true' : undefined"
                :data-outside="day.outside ? 'true' : undefined"
                :data-disabled="day.disabled ? 'true' : undefined"
                :disabled="day.disabled || disabled"
                :aria-label="day.key"
                @click="selectDate(day.date)"
              >
                {{ day.label }}
              </button>
            </div>
          </div>
        </div>
      </div>

      <div v-if="errorMessage || description" :id="helperId" class="date-picker-helper">
        <span v-if="errorMessage" class="date-picker-error">{{ errorMessage }}</span>
        <span v-else-if="description" class="date-picker-description">{{ description }}</span>
      </div>
    </div>
  </div>
</template>
