<script setup lang="ts">
import { computed } from 'vue'
import { stackStyle } from '@umstack/core'
import type { StackProps } from './layout-types.js'
import '@umstack/core/css/layout'

const props = defineProps<StackProps>()
const style = computed(() => stackStyle(props))
</script>

<template>
  <div
    class="layout-stack"
    :data-direction="direction"
    :data-align="align"
    :data-justify="justify"
    :data-wrap="wrap ? '' : undefined"
    :style="style"
  >
    <slot />
  </div>
</template>
