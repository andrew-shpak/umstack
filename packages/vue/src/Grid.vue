<script setup lang="ts">
import { computed } from 'vue'
import { gridStyle } from '@umstack/core'
import type { GridProps } from './layout-types.js'
import '@umstack/core/css/layout'

const props = defineProps<GridProps>()
const autoFit = computed(() => props.minItemWidth !== undefined && props.minItemWidth !== '')
const style = computed(() => gridStyle(props))
</script>

<template>
  <div
    class="layout-grid"
    :data-auto-fit="autoFit ? '' : undefined"
    :style="style"
  >
    <slot />
  </div>
</template>
