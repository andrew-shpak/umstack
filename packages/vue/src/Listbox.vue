<script setup lang="ts">
import '@umstack/core/css/listbox'
import type { SelectionMode } from '@umstack/core/types'

defineProps<{
  selectionMode?: SelectionMode
}>()
</script>

<template>
  <div
    class="listbox"
    role="listbox"
    :aria-multiselectable="selectionMode === 'multiple' || undefined"
  >
    <slot />
  </div>
</template>
