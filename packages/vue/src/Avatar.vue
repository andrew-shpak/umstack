<script setup lang="ts">
import '@umstack/core/css/avatar'
import type { SemanticColor, Size, Radius } from '@umstack/core/types'
import { computed, ref } from 'vue'

const props = withDefaults(defineProps<{
  src?: string
  alt?: string
  name?: string
  color?: SemanticColor
  size?: Size
  radius?: Radius
  bordered?: boolean
  disabled?: boolean
}>(), {})

const imgLoaded = ref(false)
const imgError = ref(false)

const initials = computed(() => {
  if (!props.name) return ''
  return props.name
    .split(/\s+/)
    .map((w) => w[0])
    .filter(Boolean)
    .slice(0, 2)
    .join('')
    .toUpperCase()
})

const showFallback = computed(() => !props.src || imgError.value)
</script>

<template>
  <span
    class="avatar"
    :data-color="color"
    :data-size="size"
    :data-radius="radius"
    :data-bordered="bordered ? '' : undefined"
    :data-disabled="disabled ? 'true' : undefined"
  >
    <img
      v-if="src && !imgError"
      class="avatar-img"
      :src="src"
      :alt="alt || name || ''"
      :data-loaded="imgLoaded ? 'true' : undefined"
      @load="imgLoaded = true"
      @error="imgError = true"
    />
    <span v-if="showFallback && name" class="avatar-name">{{ initials }}</span>
    <span v-if="showFallback && !name && $slots.icon" class="avatar-icon"><slot name="icon" /></span>
    <span v-if="showFallback && !name && !$slots.icon && $slots.fallback" class="avatar-fallback"><slot name="fallback" /></span>
  </span>
</template>
