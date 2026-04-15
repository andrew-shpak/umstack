<script setup lang="ts">
import '@umstack/core/css/code'
import type { SemanticColor, Size, Radius } from '@umstack/core/types'

const props = withDefaults(defineProps<{
  color?: SemanticColor
  size?: Size
  radius?: Radius
}>(), {})
</script>

<template>
  <code
    class="code"
    :data-color="color"
    :data-size="size"
    :data-radius="radius"
  >
    <slot />
  </code>
</template>
