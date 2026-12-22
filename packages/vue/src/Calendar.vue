<script setup lang="ts">
import { computed, nextTick, ref, useAttrs, useId } from 'vue'
import { CalendarState, mergeAriaIds } from '@umstack/core'
import type { CalendarProps } from './date-collection-types.js'
import '@umstack/core/css/calendar'

defineOptions({ inheritAttrs: false })

const props = defineProps<CalendarProps>()
const emit = defineEmits<{
  'update:value': [value: string]
  valueChange: [value: string]
  'update:focusedValue': [value: string]
  focusChange: [value: string]
}>()

const attrs = useAttrs()
const id = `${useId()}-calendar`
const rootRef = ref<HTMLDivElement | null>(null)
const version = ref(0)
const state = new CalendarState({ ...props })

const view = computed(() => {
  version.value
  state.sync({ ...props })
  const months = state.months
  return {
    months,
    title: months.map(month => month.title).join(' – '),
    previousDisabled: state.previousDisabled,
    nextDisabled: state.nextDisabled,
    month: state.month,
    year: state.year,
    monthsInYear: state.monthsInYear,
    yearsInEra: state.yearsInEra,
    monthLabels: Array.from({ length: state.monthsInYear }, (_, index) => ({
      value: index + 1,
      label: state.monthLabel(index + 1),
    })),
  }
})

const hasHelper = computed(() => Boolean(props.errorMessage || props.description))
const ariaLabel = computed(() =>
  props.ariaLabel || (attrs['aria-label'] as string | undefined) || props.label || 'Calendar',
)
const ariaLabelledby = computed(() =>
  props.ariaLabelledby || (attrs['aria-labelledby'] as string | undefined),
)
const ariaDescribedby = computed(() =>
  mergeAriaIds(
    props.ariaDescribedby,
    attrs['aria-describedby'] as string | undefined,
    hasHelper.value ? `${id}-helper` : undefined,
  ),
)

async function update(focus = false) {
  version.value++
  if (focus) {
    await nextTick()
    rootRef.value?.querySelector<HTMLButtonElement>('[data-date][tabindex="0"]')?.focus()
  }
}

function notifyFocus() {
  emit('update:focusedValue', state.focusedValue)
  emit('focusChange', state.focusedValue)
}

function select(value: string) {
  const selected = state.select(value)
  if (selected !== undefined) {
    emit('update:value', selected)
    emit('valueChange', selected)
    void update(Boolean(rootRef.value?.contains(document.activeElement)))
  }
}

function page(direction: -1 | 1) {
  state.page(direction)
  notifyFocus()
  void update()
}

function pick(month: number, year: number) {
  state.setMonthYear(month, year)
  notifyFocus()
  void update()
}

function onKeydown(event: KeyboardEvent) {
  if (!(event.target instanceof HTMLElement) || !event.target.hasAttribute('data-date')) return
  const rtl = rootRef.value ? getComputedStyle(rootRef.value).direction === 'rtl' : false
  if (state.key(event.key, event.shiftKey, rtl)) {
    event.preventDefault()
    notifyFocus()
    void update(true)
  }
}

function onFocusin(event: FocusEvent) {
  const target = event.target as HTMLElement | null
  const value = target?.dataset.date
  if (value && value !== state.focusedValue) {
    state.focus(value)
    if (rootRef.value) {
      for (const button of rootRef.value.querySelectorAll<HTMLButtonElement>('[data-date]')) {
        button.tabIndex = button === target ? 0 : -1
      }
    }
    notifyFocus()
  }
}
</script>

<template>
  <div
    v-bind="attrs"
    ref="rootRef"
    :class="['calendar', attrs.class]"
    role="group"
    :aria-label="ariaLabelledby ? undefined : ariaLabel"
    :aria-labelledby="ariaLabelledby"
    :aria-describedby="ariaDescribedby"
    :aria-disabled="disabled ? 'true' : 'false'"
    :data-color="color || 'primary'"
    @keydown="onKeydown"
    @focusin="onFocusin"
  >
    <div class="calendar-header">
      <button
        type="button"
        class="calendar-nav-button"
        aria-label="Previous month"
        :disabled="view.previousDisabled"
        @click="page(-1)"
      >‹</button>
      <div class="calendar-title" aria-live="polite" aria-atomic="true">{{ view.title }}</div>
      <button
        type="button"
        class="calendar-nav-button"
        aria-label="Next month"
        :disabled="view.nextDisabled"
        @click="page(1)"
      >›</button>
    </div>

    <div v-if="showMonthAndYearPickers" class="calendar-pickers">
      <select
        aria-label="Month"
        :disabled="disabled"
        :value="String(view.month)"
        @change="pick(Number(($event.target as HTMLSelectElement).value), view.year)"
      >
        <option v-for="item in view.monthLabels" :key="item.value" :value="String(item.value)">
          {{ item.label }}
        </option>
      </select>
      <input
        type="number"
        aria-label="Year"
        :min="1"
        :max="view.yearsInEra"
        :value="String(view.year)"
        :disabled="disabled"
        @change="pick(view.month, Number(($event.target as HTMLInputElement).value))"
      />
    </div>

    <div class="calendar-months">
      <table
        v-for="month in view.months"
        :key="month.value"
        class="calendar-grid"
        role="grid"
        :aria-label="month.title"
        :aria-readonly="readOnly ? 'true' : 'false'"
      >
        <thead>
          <tr>
            <th v-for="(weekday, index) in month.weekdays" :key="index" scope="col" :abbr="weekday.long">
              {{ weekday.short }}
            </th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(week, weekIndex) in month.weeks" :key="weekIndex">
            <td v-for="day in week" :key="day.value" :aria-selected="day.selected ? 'true' : 'false'">
              <button
                type="button"
                class="calendar-day"
                :data-date="day.value"
                :tabindex="day.focused && !day.disabled ? 0 : -1"
                :disabled="day.disabled"
                :aria-disabled="day.disabled || day.unavailable ? 'true' : 'false'"
                :aria-label="day.label"
                :aria-current="day.today ? 'date' : undefined"
                :data-selected="day.selected ? 'true' : undefined"
                :data-today="day.today ? 'true' : undefined"
                :data-outside="day.outside ? 'true' : undefined"
                :data-unavailable="day.unavailable ? 'true' : undefined"
                @click="select(day.value)"
              >{{ day.text }}</button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <p
      v-if="hasHelper"
      :id="`${id}-helper`"
      class="calendar-helper"
      :data-invalid="errorMessage ? '' : undefined"
    >{{ errorMessage || description }}</p>
  </div>
</template>
