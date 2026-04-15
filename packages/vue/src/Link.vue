<script setup lang="ts">
import '@umstack/core/css/link'
import type { LinkColor, LinkUnderline, Size } from '@umstack/core/types'

const props = withDefaults(defineProps<{
  href?: string
  color?: LinkColor
  size?: Size
  underline?: LinkUnderline
  block?: boolean
  disabled?: boolean
  external?: boolean
  showAnchorIcon?: boolean
  disableAnimation?: boolean
}>(), {
  color: 'primary',
})
</script>

<template>
  <a
    :href="disabled ? undefined : href"
    class="link"
    :data-color="color"
    :data-size="size"
    :data-underline="underline"
    :data-block="block || undefined"
    :data-disable-animation="disableAnimation || undefined"
    :data-disabled="disabled ? 'true' : undefined"
    :target="external ? '_blank' : undefined"
    :rel="external ? 'noreferrer' : undefined"
    :aria-disabled="disabled || undefined"
    :tabindex="disabled ? -1 : undefined"
  >
    <slot />
    <span v-if="external && showAnchorIcon !== false" class="link-icon" aria-hidden="true">
      <svg
        width="1em"
        height="1em"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
      >
        <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
        <polyline points="15 3 21 3 21 9" />
        <line x1="10" x2="21" y1="14" y2="3" />
      </svg>
    </span>
  </a>
</template>
