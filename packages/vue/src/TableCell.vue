<script setup lang="ts">
import '@umstack/core/css/table'

withDefaults(defineProps<{
  pinned?: 'left' | 'right'
  colSpan?: number
}>(), {})
</script>

<template>
  <td
    class="table-cell"
    :colspan="colSpan"
    :data-pinned="pinned"
  >
    <slot />
  </td>
</template>
