<script setup lang="ts">
import '@umstack/core/css/table'
import type { TableLayout } from '@umstack/core/types'

withDefaults(defineProps<{
  ariaLabel?: string
  ariaLabelledby?: string
  ariaDescribedby?: string
  striped?: boolean
  compact?: boolean
  stickyHeader?: boolean
  layout?: TableLayout
}>(), {})
</script>

<template>
  <div
    class="table-root"
    :data-striped="striped ? 'true' : undefined"
    :data-compact="compact ? 'true' : undefined"
    :data-sticky-header="stickyHeader ? 'true' : undefined"
  >
    <div class="table-wrapper">
      <table :aria-label="ariaLabel" :aria-labelledby="ariaLabelledby" :aria-describedby="ariaDescribedby" class="table" :data-layout="layout">
        <slot />
      </table>
    </div>
  </div>
</template>
