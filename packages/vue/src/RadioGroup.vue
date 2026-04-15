<script setup lang="ts">
import '@umstack/core/css/radio'
import type { SemanticColor, Size, Orientation } from '@umstack/core/types'
import { provide } from 'vue'

const model = defineModel<string>()

const props = withDefaults(defineProps<{
  name?: string
  color?: SemanticColor
  size?: Size
  orientation?: Orientation
  disabled?: boolean
  required?: boolean
}>(), {})

provide('um-radio-group', {
  props,
  model,
})
</script>

<template>
  <div
    class="radio-group"
    role="radiogroup"
    :data-orientation="orientation"
    :data-disabled="disabled ? 'true' : undefined"
  >
    <slot />
  </div>
</template>
