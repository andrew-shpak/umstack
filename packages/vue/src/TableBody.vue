<script setup lang="ts">
import '@umstack/core/css/table'

withDefaults(defineProps<{
  colSpan?: number
}>(), { colSpan: 1 })

defineSlots<{
  default?(): any
  empty?(): any
}>()
</script>

<template>
  <tbody class="table-body">
    <!-- Slot fallback content also covers a default slot that renders no rows. -->
    <slot>
      <tr v-if="$slots.empty" class="table-row table-empty-row">
        <td class="table-cell table-empty" :colspan="colSpan">
          <slot name="empty" />
        </td>
      </tr>
    </slot>
  </tbody>
</template>
