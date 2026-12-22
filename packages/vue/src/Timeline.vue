<script setup lang="ts">
import type { TimelineProps } from './layout-types.js'
import '@umstack/core/css/timeline'

defineProps<TimelineProps>()
</script>

<template>
  <ol class="timeline" role="list" :aria-label="label || 'Timeline'">
    <slot />
  </ol>
</template>
