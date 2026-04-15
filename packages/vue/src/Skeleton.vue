<script setup lang="ts">
import '@umstack/core/css/skeleton'
import type { Radius } from '@umstack/core/types'

const props = withDefaults(defineProps<{
  isLoaded?: boolean
  radius?: Radius
  disableAnimation?: boolean
}>(), {})
</script>

<template>
  <div
    class="skeleton"
    :data-loaded="isLoaded ? 'true' : undefined"
    :data-radius="radius"
    :data-disable-animation="disableAnimation || undefined"
  >
    <slot />
  </div>
</template>
