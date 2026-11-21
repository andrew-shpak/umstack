<script setup lang="ts">
import {
  computed,
  ref,
  useId,
  onMounted,
  onBeforeUnmount,
  watchEffect,
} from 'vue'
import { cls } from '@umstack/core'
import type { NavLinkOptions } from '@umstack/core'
import '@umstack/core/css/nav-link'
defineOptions({ inheritAttrs: false })
type Props = NavLinkOptions & {
  onClick?: (event: MouseEvent) => void
  class?: string
  tabindex?: number | string
}
const p = defineProps<Props>()
const slots = defineSlots<{
  icon?: () => unknown
  startContent?: () => unknown
  endContent?: () => unknown
  default?: () => unknown
}>()
const id = useId()
function click(event: MouseEvent) {
  if (p.disabled) {
    event.preventDefault()
    event.stopPropagation()
  } else p.onClick?.(event)
}
function block(event: MouseEvent | KeyboardEvent) {
  if (
    p.disabled &&
    (!('key' in event) || event.key === 'Enter' || event.key === ' ')
  )
    event.preventDefault()
}
</script>
<template>
  <a
    v-bind="$attrs"
    :class="cls('nav-link', p.class)"
    :href="p.disabled ? undefined : p.href"
    :title="p.title"
    :aria-label="p.ariaLabel"
    :aria-current="p.active ? 'page' : undefined"
    :aria-disabled="p.disabled || undefined"
    :tabindex="p.disabled ? -1 : p.tabindex"
    :data-active="p.active ? 'true' : undefined"
    :data-disabled="p.disabled ? 'true' : undefined"
    :data-size="p.size"
    :data-disable-animation="p.disableAnimation ? '' : undefined"
    @click="click"
    @auxclick="block"
    @keydown="block"
    ><template v-if="!!slots.icon"
      ><span class="nav-link-icon" aria-hidden="true"
        ><slot name="icon" /></span></template
    ><template v-if="!!slots.startContent"
      ><span class="nav-link-start"
        ><slot name="startContent" /></span></template
    ><span class="nav-link-label"><slot /></span
    ><template v-if="!!slots.endContent"
      ><span class="nav-link-end"><slot name="endContent" /></span></template
  ></a>
</template>
