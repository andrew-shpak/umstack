<script setup lang="ts">
import '@umstack/core/css/alert-dialog'
import type { SemanticColor } from '@umstack/core/types'

withDefaults(defineProps<{
  status?: SemanticColor
}>(), {
  status: 'default',
})
</script>

<template>
  <div class="alert-dialog-icon" :data-status="status" aria-hidden="true">
    <slot />
  </div>
</template>
