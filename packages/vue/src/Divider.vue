<script setup lang="ts">
import '@umstack/core/css/divider'
import type { Orientation } from '@umstack/core/types'

const props = withDefaults(defineProps<{
  orientation?: Orientation
  color?: 'primary' | 'secondary'
}>(), {})
</script>

<template>
  <hr
    class="divider"
    role="separator"
    :aria-orientation="orientation ?? 'horizontal'"
    :data-orientation="orientation"
    :data-color="color"
  />
</template>
