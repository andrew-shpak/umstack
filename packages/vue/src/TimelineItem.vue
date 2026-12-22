<script setup lang="ts">
import type { TimelineItemProps } from './layout-types.js'
import '@umstack/core/css/timeline'

defineProps<TimelineItemProps>()
const slots = defineSlots<{ default?: () => unknown }>()
</script>

<template>
  <li
    class="timeline-item"
    :data-color="color"
    :aria-current="current ? 'step' : undefined"
  >
    <span class="timeline-marker" aria-hidden="true" />
    <p class="timeline-title">{{ title }}</p>
    <time v-if="time" class="timeline-time" :datetime="dateTime">{{ time }}</time>
    <div v-if="slots.default" class="timeline-content"><slot /></div>
  </li>
</template>
