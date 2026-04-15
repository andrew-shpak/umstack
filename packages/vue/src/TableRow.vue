<script setup lang="ts">
import '@umstack/core/css/table'

withDefaults(defineProps<{
  selected?: boolean
  disabled?: boolean
}>(), {})
</script>

<template>
  <tr
    class="table-row"
    :data-selected="selected ? 'true' : undefined"
    :data-disabled="disabled ? 'true' : undefined"
  >
    <slot />
  </tr>
</template>
