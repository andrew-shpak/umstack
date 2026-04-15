<script setup lang="ts">
import '@umstack/core/css/toggle-button'
import type { ToggleVariant, SemanticColor, Size } from '@umstack/core/types'

const props = withDefaults(defineProps<{
  variant?: ToggleVariant
  color?: SemanticColor
  size?: Size
  isSelected?: boolean
  iconOnly?: boolean
  disabled?: boolean
  disableAnimation?: boolean
}>(), {
  variant: 'default',
  color: 'default',
  size: 'md',
})
</script>

<template>
  <button
    type="button"
    class="toggle-btn"
    :aria-pressed="isSelected ? 'true' : 'false'"
    :data-variant="variant"
    :data-color="color"
    :data-size="size"
    :data-selected="isSelected ? 'true' : undefined"
    :data-disabled="disabled ? 'true' : undefined"
    :data-icon-only="iconOnly || undefined"
    :data-disable-animation="disableAnimation || undefined"
    :disabled="disabled"
  >
    <slot />
  </button>
</template>
