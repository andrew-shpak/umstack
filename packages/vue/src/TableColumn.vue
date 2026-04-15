<script setup lang="ts">
import '@umstack/core/css/table'
import { computed } from 'vue'

const props = withDefaults(defineProps<{
  pinned?: 'left' | 'right'
  sortable?: boolean
  sortDirection?: 'asc' | 'desc'
  width?: string | number
  colSpan?: number
}>(), {})

const style = computed(() => {
  if (props.width === undefined) return undefined
  return { width: typeof props.width === 'number' ? `${props.width}px` : props.width }
})
</script>

<template>
  <th
    class="table-column-header"
    scope="col"
    :col-span="colSpan"
    :style="style"
    :data-pinned="pinned"
    :data-sortable="sortable ? '' : undefined"
    :data-sort-direction="sortDirection"
  >
    <slot />
  </th>
</template>
