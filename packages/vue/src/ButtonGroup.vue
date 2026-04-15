<script setup lang="ts">
import '@umstack/core/css/button'
import type { ButtonVariant, SemanticColor, Size } from '@umstack/core/types'

withDefaults(defineProps<{
  variant?: ButtonVariant
  color?: SemanticColor
  size?: Size
  fullWidth?: boolean
}>(), {})
</script>

<template>
  <div
    class="btn-group"
    role="group"
    :data-variant="variant"
    :data-color="color"
    :data-size="size"
    :data-full-width="fullWidth || undefined"
  >
    <slot />
  </div>
</template>
