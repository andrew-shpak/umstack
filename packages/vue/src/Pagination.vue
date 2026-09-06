<script setup lang="ts">
import { computed, nextTick, onBeforeUpdate, onUpdated, ref, useAttrs } from 'vue'
import { clampPage, pageCount, paginationControls, paginationKeyTarget, paginationTarget } from '@umstack/core'
import type { PaginationControl } from '@umstack/core'
import type { PaginationProps } from './pagination-types.js'
import '@umstack/core/css/pagination'

const props = defineProps<PaginationProps>()
defineOptions({ inheritAttrs: false })
const attrs = useAttrs()
const emit = defineEmits<{ 'update:page': [page: number]; pageChange: [page: number] }>()
defineSlots<{ item?: (props: { item: PaginationControl }) => unknown; summary?: (props: { page: number; total: number }) => unknown }>()
const value = ref(props.defaultPage ?? 1)
const nav = ref<HTMLElement>()
const total = computed(() => pageCount(props.total))
const page = computed(() => clampPage(props.page ?? value.value, total.value))
const controls = computed(() => paginationControls({ ...props, page: page.value }))

function focusCurrent() {
  const target = nav.value?.querySelector<HTMLButtonElement>('button[aria-current="page"]:not(:disabled)')
    ?? nav.value?.querySelector<HTMLButtonElement>('button:not(:disabled)')
  target?.focus()
}

let focused: HTMLElement | undefined
onBeforeUpdate(() => { focused = nav.value?.contains(document.activeElement) ? document.activeElement as HTMLElement : undefined })
onUpdated(() => {
  if (focused && (!nav.value?.contains(focused) || focused.matches(':disabled'))
    && (document.activeElement === document.body || document.activeElement === focused)) focusCurrent()
  focused = undefined
})

async function select(target: number, focus = false) {
  if (props.disabled) return
  const next = paginationTarget(target, total.value, props.loop)
  if (next !== page.value) {
    if (props.page === undefined) value.value = next
    emit('update:page', next)
    emit('pageChange', next)
  }
  if (focus) { await nextTick(); if (nav.value?.isConnected) focusCurrent() }
}

function onKeydown(event: KeyboardEvent) {
  const listeners = attrs.onKeydown
  if (typeof listeners === 'function') listeners(event)
  else if (Array.isArray(listeners)) for (const listener of listeners) listener(event)
  if (props.disabled || event.altKey || event.ctrlKey || event.metaKey || event.defaultPrevented) return
  const next = paginationKeyTarget(event.key, page.value, total.value, getComputedStyle(nav.value!).direction === 'rtl')
  if (next === undefined) return
  event.preventDefault()
  void select(next, true)
}
</script>

<template>
  <nav v-bind="{ ...attrs, onKeydown: undefined }" ref="nav" :class="['pagination', classNames?.base, attrs.class]" :aria-label="(attrs['aria-label'] as string | undefined) ?? label ?? 'Pagination'"
    :data-size="size" :data-color="color" :data-radius="radius" @keydown="onKeydown">
    <template v-for="item in controls" :key="item.value">
      <span v-if="compact && item.value === 'next'" :class="['pagination-summary', classNames?.summary]" aria-live="polite" aria-atomic="true">
        <slot name="summary" :page="page" :total="total">{{ page }} / {{ total }}</slot>
      </span>
      <button type="button" :class="['pagination-item', classNames?.item, item.value === 'previous' ? classNames?.previous : item.value === 'next' ? classNames?.next : undefined]"
        :data-control="item.value" :aria-label="item.label" :aria-current="item.selected ? 'page' : undefined"
        :disabled="item.disabled" @click="select(item.page)">
        <slot name="item" :item="item"><span :class="{ 'pagination-chevron': item.value === 'previous' || item.value === 'next' }">{{ item.text }}</span></slot>
      </button>
    </template>
  </nav>
</template>
