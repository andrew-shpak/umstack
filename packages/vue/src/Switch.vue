<script setup lang="ts">
import '@umstack/core/css/switch'
import type { SemanticColor, Size } from '@umstack/core/types'

const model = defineModel<boolean>()

const props = withDefaults(defineProps<{
  color?: SemanticColor
  size?: Size
  disableAnimation?: boolean
  id?: string
  name?: string
  value?: string
  disabled?: boolean
  readOnly?: boolean
  required?: boolean
  ariaLabel?: string
  ariaLabelledby?: string
}>(), {
  color: 'primary',
  size: 'md',
})

const inputValue = () => props.value ?? 'on'

function onChange(event: Event) {
  model.value = (event.target as HTMLInputElement).checked
}
</script>

<template>
  <label
    class="switch"
    :data-color="color"
    :data-size="size"
    :data-disabled="disabled ? 'true' : undefined"
    :data-readonly="readOnly ? 'true' : undefined"
    :data-disable-animation="disableAnimation || undefined"
  >
    <input
      v-if="readOnly && model"
      type="hidden"
      :name="name"
      :value="inputValue()"
    />
    <input
      class="switch-input"
      type="checkbox"
      role="switch"
      :id="id"
      :name="readOnly ? undefined : name"
      :value="inputValue()"
      :checked="model"
      :disabled="disabled || readOnly"
      :aria-readonly="readOnly ? 'true' : undefined"
      :aria-label="ariaLabel"
      :aria-labelledby="ariaLabelledby"
      :required="required || undefined"
      @change="onChange"
    />
    <span class="switch-wrapper" aria-hidden="true">
      <span v-if="$slots.start" class="switch-start-content"><slot name="start" /></span>
      <span class="switch-thumb">
        <span v-if="$slots.thumbIcon" class="switch-thumb-icon"><slot name="thumbIcon" /></span>
      </span>
      <span v-if="$slots.end" class="switch-end-content"><slot name="end" /></span>
    </span>
    <span v-if="$slots.default" class="switch-label"><slot /></span>
  </label>
</template>
