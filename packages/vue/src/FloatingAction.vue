<script setup lang="ts">
import type { FloatingActionProps } from './layout-types.js'
import '@umstack/core/css/floating-action'

defineProps<FloatingActionProps>()
const slots = defineSlots<{
  icon?: () => unknown
  default?: () => unknown
}>()
</script>

<template>
  <button
    type="button"
    class="floating-action"
    :aria-label="extended ? undefined : label"
    :disabled="disabled"
    :data-extended="extended ? '' : undefined"
    :data-placement="placement"
    :data-color="color"
    :data-size="size"
  >
    <span v-if="slots.icon || slots.default" class="floating-action-icon" aria-hidden="true">
      <slot name="icon"><slot /></slot>
    </span>
    <span v-if="extended" class="floating-action-label">{{ label }}</span>
  </button>
</template>
