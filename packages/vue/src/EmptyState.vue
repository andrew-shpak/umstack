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
import type { EmptyStateOptions } from '@umstack/core'
import '@umstack/core/css/empty-state'
defineOptions({ inheritAttrs: false })
type Props = EmptyStateOptions & {
  title: string
  description?: string
  class?: string
}
const p = defineProps<Props>()
const slots = defineSlots<{
  icon?: () => unknown
  action?: () => unknown
  default?: () => unknown
}>()
const id = useId()
</script>
<template>
  <section
    :class="cls('empty-state', p.class)"
    :data-size="p.size ?? 'default'"
    :data-variant="p.variant ?? 'framed'"
    :data-shadow="p.shadow"
    :data-disable-animation="p.disableAnimation ? '' : undefined"
    :aria-labelledby="id + '-title'"
    :aria-describedby="p.description ? id + '-description' : undefined"
  >
    <template v-if="!!slots.icon"
      ><div class="empty-state-icon" aria-hidden="true">
        <slot name="icon" /></div
    ></template>
    <div class="empty-state-body">
      <component
        :is="'h' + (p.headingLevel ?? 3)"
        class="empty-state-title"
        :id="id + '-title'"
        >{{ p.title }}</component
      ><template v-if="p.description"
        ><p class="empty-state-description" :id="id + '-description'">
          {{ p.description }}
        </p></template
      >
    </div>
    <template v-if="!!slots.action || !!slots.default"
      ><div class="empty-state-actions"><slot name="action" /><slot /></div
    ></template>
  </section>
</template>
