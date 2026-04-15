<script setup lang="ts">
import '@umstack/core/css/tabs'
import type { TabsVariant, SemanticColor, Size, Radius } from '@umstack/core/types'

withDefaults(defineProps<{
  variant?: TabsVariant
  color?: SemanticColor
  size?: Size
  radius?: Radius
  fullWidth?: boolean
}>(), {})
</script>

<template>
  <div
    class="tabs"
    :data-variant="variant"
    :data-color="color"
    :data-size="size"
    :data-radius="radius"
    :data-full-width="fullWidth ? '' : undefined"
  >
    <slot />
  </div>
</template>
