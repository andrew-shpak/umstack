<script setup lang="ts">
import { useId } from 'vue'
import { mergeAriaIds } from '@umstack/core'
const fieldId = useId()

import '@umstack/core/css/slider'
import { computed } from 'vue'
import type { SemanticColor, Size } from '@umstack/core/types'

const model = defineModel<number>()

const props = withDefaults(defineProps<{
  ariaLabel?: string
  ariaLabelledby?: string
  ariaDescribedby?: string
  color?: SemanticColor
  size?: Size
  min?: number
  max?: number
  step?: number
  label?: string
  showValue?: boolean
  disabled?: boolean
  name?: string
}>(), {
  color: 'default',
  size: 'md',
  min: 0,
  max: 100,
  step: 1,
})

const resolvedValue = computed(() => {
  const val = model.value ?? props.min
  return Math.min(props.max, Math.max(props.min, val))
})

const pct = computed(() => {
  const range = Math.max(props.max - props.min, 1)
  return ((resolvedValue.value - props.min) / range) * 100
})

function onInput(event: Event) {
  model.value = Number((event.target as HTMLInputElement).value)
}
</script>

<template>
  <div
    class="slider"
    :data-color="color"
    :data-size="size"
    :data-disabled="disabled ? 'true' : undefined"
  >
    <div v-if="label || showValue" class="slider-label-wrapper">
      <label :for="fieldId" v-if="label" class="slider-label">{{ label }}</label>
      <span v-if="showValue" class="slider-value">{{ resolvedValue }}</span>
    </div>
    <input
        :id="fieldId"
        :aria-label="ariaLabel"
        :aria-labelledby="ariaLabelledby"
        :aria-describedby="mergeAriaIds(ariaDescribedby)"
      class="slider-input"
      type="range"
      :name="name"
      :value="resolvedValue"
      :min="min"
      :max="max"
      :step="step"
      :disabled="disabled"
      :style="{ '--slider-percent': `${pct}%` }"
      @input="onInput"
    />
  </div>
</template>
