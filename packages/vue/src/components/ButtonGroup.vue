<script setup lang="ts">
import '@umstack/core/css/button'
import type { ButtonVariant, SemanticColor, Size } from '@umstack/core'

defineProps<{
  variant?: ButtonVariant
  color?: SemanticColor
  size?: Size
  fullWidth?: boolean
}>()
</script>

<template>
  <um-button-group
    :variant
    :color
    :size
    :full-width="fullWidth || undefined"
  >
    <slot />
  </um-button-group>
</template>
