<script setup lang="ts">
import '@umstack/core/css/radio'
import type { SemanticColor, Size } from '@umstack/core/types'
import { computed, inject } from 'vue'

const props = withDefaults(defineProps<{
  ariaLabel?: string
  ariaLabelledby?: string
  ariaDescribedby?: string
  value: string
  color?: SemanticColor
  size?: Size
  disabled?: boolean
  description?: string
}>(), {})

const group = inject<any>('um-radio-group', null)

const resolvedColor = computed(() => props.color ?? group?.props.color)
const resolvedSize = computed(() => props.size ?? group?.props.size)
const resolvedDisabled = computed(() => Boolean(group?.props.disabled || props.disabled))
const resolvedRequired = computed(() => Boolean(group?.props.required))
const resolvedName = computed(() => group?.props.name)
const resolvedChecked = computed(() =>
  group?.model?.value !== undefined ? group.model.value === props.value : undefined
)

function onChange() {
  if (group?.model) {
    group.model.value = props.value
  }
}
</script>

<template>
  <label
    class="radio"
    :data-color="resolvedColor"
    :data-size="resolvedSize"
  >
    <input
      :aria-label="ariaLabel"
      :aria-labelledby="ariaLabelledby"
      :aria-describedby="ariaDescribedby"
      class="radio-input"
      type="radio"
      :name="resolvedName"
      :value="value"
      :checked="resolvedChecked"
      :disabled="resolvedDisabled || undefined"
      :required="resolvedRequired || undefined"
      @change="onChange"
    />
    <span class="radio-label-wrapper">
      <span class="radio-label"><slot /></span>
      <span v-if="description" class="radio-description">{{ description }}</span>
    </span>
  </label>
</template>
