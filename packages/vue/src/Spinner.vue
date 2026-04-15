<script setup lang="ts">
import '@umstack/core/css/spinner'
import type { SpinnerVariant, SemanticColor, Size } from '@umstack/core/types'

const props = withDefaults(defineProps<{
  variant?: SpinnerVariant
  color?: SemanticColor
  size?: Size
  label?: string
  disableAnimation?: boolean
}>(), {
  variant: 'default',
})
</script>

<template>
  <div
    class="spinner"
    role="status"
    :aria-label="label || 'Loading'"
    :data-variant="variant !== 'default' ? variant : undefined"
    :data-color="color"
    :data-size="size"
    :data-disable-animation="disableAnimation || undefined"
  >
    <template v-if="variant === 'wave'">
      <span class="spinner-wave-bar" />
      <span class="spinner-wave-bar" />
      <span class="spinner-wave-bar" />
    </template>
    <template v-if="variant === 'dots'">
      <span class="spinner-dot" />
      <span class="spinner-dot" />
      <span class="spinner-dot" />
    </template>
    <span v-if="label" class="spinner-label">{{ label }}</span>
  </div>
</template>
