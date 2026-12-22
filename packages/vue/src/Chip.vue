<script setup lang="ts">
import '@umstack/core/css/chip'
import { xIcon } from '@umstack/core'
import type { ChipVariant, SemanticColor, Size, Radius } from '@umstack/core/types'
import { computed } from 'vue'

const props = withDefaults(defineProps<{
  variant?: ChipVariant
  color?: SemanticColor
  size?: Size
  radius?: Radius
  disabled?: boolean
  closeable?: boolean
}>(), {})

const emit = defineEmits<{
  close: []
}>()

const isDot = computed(() => props.variant === 'dot')
</script>

<template>
  <span
    class="chip"
    :data-variant="variant"
    :data-color="color"
    :data-size="size"
    :data-radius="radius"
    :data-disabled="disabled ? 'true' : undefined"
    :data-closeable="closeable ? '' : undefined"
  >
    <span v-if="isDot" class="chip-dot" />
    <slot name="avatar" />
    <slot name="start" />
    <span class="chip-content"><slot /></span>
    <slot name="end" />
    <button
      v-if="closeable"
      type="button"
      class="chip-close"
      aria-label="Close"
      :disabled="disabled || undefined"
      @click="emit('close')"
    >
      <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path :d="xIcon" /></svg>
    </button>
  </span>
</template>
