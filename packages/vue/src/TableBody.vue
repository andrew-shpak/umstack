<script setup lang="ts">
import '@umstack/core/css/table'

withDefaults(defineProps<{
  colSpan?: number
}>(), { colSpan: 1 })

const slots = defineSlots<{
  default?(): any
  empty?(): any
}>()
</script>

<template>
  <tbody class="table-body">
    <slot v-if="$slots.default" />
    <tr v-else-if="$slots.empty" class="table-row table-empty-row">
      <td class="table-cell table-empty" :col-span="colSpan">
        <slot name="empty" />
      </td>
    </tr>
  </tbody>
</template>
