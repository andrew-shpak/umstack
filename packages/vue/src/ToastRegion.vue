<script setup lang="ts">
import '@umstack/core/css/toast'
import type { ToastPlacement } from '@umstack/core/types'

defineProps<{
  placement?: ToastPlacement
}>()
</script>

<template>
  <div
    class="toast-region"
    :data-placement="placement"
    aria-live="polite"
  >
    <slot />
  </div>
</template>
