<script setup lang="ts">
import '@umstack/core/css/spacer'

const props = withDefaults(defineProps<{
  x?: string
  y?: string
  inline?: boolean
}>(), {})
</script>

<template>
  <div
    class="spacer"
    :style="{ '--spacer-x': x, '--spacer-y': y }"
    aria-hidden="true"
    :data-inline="inline || undefined"
  />
</template>
