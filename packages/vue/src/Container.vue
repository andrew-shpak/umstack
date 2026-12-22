<script setup lang="ts">
import type { ContainerProps } from './layout-types.js'
import '@umstack/core/css/layout'

defineProps<ContainerProps>()
</script>

<template>
  <div
    class="layout-container"
    :data-size="size"
    :data-flush="flush ? '' : undefined"
  >
    <slot />
  </div>
</template>
