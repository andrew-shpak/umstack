<script setup lang="ts">
import '@umstack/core/css/toggle-button'
import type { Orientation } from '@umstack/core/types'

withDefaults(defineProps<{
  orientation?: Orientation
}>(), {
  orientation: 'horizontal',
})
</script>

<template>
  <div
    class="toggle-btn-group"
    role="group"
    :data-orientation="orientation"
  >
    <slot />
  </div>
</template>
