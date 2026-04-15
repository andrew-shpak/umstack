<script setup lang="ts">
import '@umstack/core/css/progress'
import { computed } from 'vue'
import type { SemanticColor, Size, Radius } from '@umstack/core/types'

const props = withDefaults(defineProps<{
  value?: number
  minValue?: number
  maxValue?: number
  color?: SemanticColor
  size?: Size
  radius?: Radius
  striped?: boolean
  indeterminate?: boolean
  label?: string
  valueLabel?: string
  showValueLabel?: boolean
  disableAnimation?: boolean
}>(), {
  value: 0,
  minValue: 0,
  maxValue: 100,
})

const safeRange = computed(() => props.maxValue - props.minValue || 1)
const pct = computed(() => Math.min(100, Math.max(0, ((props.value - props.minValue) / safeRange.value) * 100)))
const displayValue = computed(() => props.valueLabel || `${Math.round(pct.value)}%`)
</script>

<template>
  <div
    class="progress"
    role="progressbar"
    :aria-valuenow="indeterminate ? undefined : value"
    :aria-valuemin="minValue"
    :aria-valuemax="maxValue"
    :aria-label="label"
    :aria-valuetext="indeterminate ? undefined : displayValue"
    :data-color="color"
    :data-size="size"
    :data-radius="radius"
    :data-striped="striped || undefined"
    :data-indeterminate="indeterminate || undefined"
    :data-disable-animation="disableAnimation || undefined"
  >
    <div v-if="label || showValueLabel" class="progress-label-wrapper">
      <span v-if="label" class="progress-label">{{ label }}</span>
      <span v-if="showValueLabel" class="progress-value">{{ displayValue }}</span>
    </div>
    <div class="progress-track">
      <div
        class="progress-indicator"
        :style="indeterminate ? undefined : { '--progress-value': `${pct}%` }"
      />
    </div>
  </div>
</template>
