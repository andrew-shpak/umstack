<script setup lang="ts">
import '@umstack/core/css/checkbox'
import type { SemanticColor, Size, Radius } from '@umstack/core/types'
import { ref, watchEffect } from 'vue'

const model = defineModel<boolean>()

const props = withDefaults(defineProps<{
  color?: SemanticColor
  size?: Size
  radius?: Radius
  lineThrough?: boolean
  disableAnimation?: boolean
  name?: string
  value?: string
  indeterminate?: boolean
  disabled?: boolean
  readOnly?: boolean
  required?: boolean
}>(), {})

const inputRef = ref<HTMLInputElement | null>(null)

watchEffect(() => {
  if (inputRef.value) {
    inputRef.value.indeterminate = Boolean(props.indeterminate)
  }
})

function onChange(event: Event) {
  model.value = (event.target as HTMLInputElement).checked
}
</script>

<template>
  <label
    class="checkbox"
    :data-color="color"
    :data-size="size"
    :data-radius="radius"
    :data-line-through="lineThrough || undefined"
    :data-disable-animation="disableAnimation || undefined"
  >
    <span class="checkbox-icon-wrapper">
      <input
        ref="inputRef"
        class="checkbox-input"
        type="checkbox"
        :name="name"
        :value="value"
        :checked="model"
        :disabled="disabled || undefined"
        :readonly="readOnly || undefined"
        :required="required || undefined"
        :aria-checked="indeterminate ? 'mixed' : undefined"
        @change="onChange"
      />
      <span class="checkbox-icon" aria-hidden="true">
        <slot name="icon">
          <svg
            viewBox="0 0 24 24"
            width="1em"
            height="1em"
            fill="none"
            stroke="currentColor"
            stroke-width="3"
          >
            <polyline points="4 12 10 18 20 6" />
          </svg>
        </slot>
      </span>
    </span>
    <span v-if="$slots.default" class="checkbox-label"><slot /></span>
  </label>
</template>
