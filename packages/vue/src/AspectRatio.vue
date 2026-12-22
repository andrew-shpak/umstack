<script setup lang="ts">
import { computed } from 'vue'
import { aspectRatioStyle } from '@umstack/core'
import type { AspectRatioProps } from './layout-types.js'
import '@umstack/core/css/layout'

const props = defineProps<AspectRatioProps>()
const style = computed(() => aspectRatioStyle(props))
</script>

<template>
  <div class="aspect-ratio" :style="style">
    <slot />
  </div>
</template>
