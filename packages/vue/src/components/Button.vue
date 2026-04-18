<script setup lang="ts">
import '@umstack/core/css/button'
import type { ButtonVariant, SemanticColor, Size, Radius } from '@umstack/core'

defineProps<{
  variant?: ButtonVariant
  color?: SemanticColor
  size?: Size
  radius?: Radius
  type?: 'button' | 'submit' | 'reset'
  disabled?: boolean
  loading?: boolean
  fullWidth?: boolean
  iconOnly?: boolean
  href?: string
  disableAnimation?: boolean
}>()
</script>

<template>
  <um-button
    :variant
    :color
    :size
    :radius
    :type
    :disabled="disabled || undefined"
    :loading="loading || undefined"
    :full-width="fullWidth || undefined"
    :icon-only="iconOnly || undefined"
    :href
    :disable-animation="disableAnimation || undefined"
  >
    <slot />
  </um-button>
</template>
