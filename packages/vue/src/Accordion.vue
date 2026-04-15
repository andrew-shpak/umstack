<script setup lang="ts">
import '@umstack/core/css/accordion'
import type { AccordionVariant, SelectionMode } from '@umstack/core/types'

withDefaults(defineProps<{
  variant?: AccordionVariant
  selectionMode?: SelectionMode
  showDivider?: boolean
  compact?: boolean
  disableAnimation?: boolean
}>(), {})
</script>

<template>
  <div
    class="accordion"
    :data-variant="variant"
    :data-show-divider="showDivider ? 'true' : undefined"
    :data-compact="compact ? 'true' : undefined"
    :data-disable-animation="disableAnimation ? '' : undefined"
  >
    <slot />
  </div>
</template>
