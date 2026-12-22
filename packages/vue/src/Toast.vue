<script setup lang="ts">
import '@umstack/core/css/toast'
import type { SemanticColor, ToastVariant } from '@umstack/core/types'

const props = defineProps<{
  color?: SemanticColor
  variant?: ToastVariant
  closeable?: boolean
  exiting?: boolean
  duration?: number
}>()

const emit = defineEmits<{
  close: []
}>()
</script>

<template>
  <div
    class="toast"
    role="alert"
    :data-variant="variant"
    :data-color="color"
    :data-exiting="exiting ? 'true' : undefined"
  >
    <span v-if="$slots.icon" class="toast-icon" aria-hidden="true"><slot name="icon" /></span>
    <div class="toast-body">
      <div v-if="$slots.title" class="toast-title"><slot name="title" /></div>
      <div v-if="$slots.default" class="toast-description"><slot /></div>
    </div>
    <button
      v-if="closeable"
      type="button"
      class="toast-close"
      aria-label="Dismiss"
      @click="emit('close')"
    >
      <svg aria-hidden="true" width="1em" height="1em" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <line x1="18" x2="6" y1="6" y2="18" />
        <line x1="6" x2="18" y1="6" y2="18" />
      </svg>
    </button>
    <div
      v-if="duration !== undefined && duration > 0"
      class="toast-progress"
      aria-hidden="true"
      :style="{ '--toast-duration': `${duration}ms` }"
    />
  </div>
</template>
