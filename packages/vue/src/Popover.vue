<script setup lang="ts">
import '@umstack/core/css/popover'
import type { PopoverPlacement } from '@umstack/core/types'
import { ref, watch, onMounted, useId } from 'vue'

const open = defineModel<boolean>('open')

const props = withDefaults(defineProps<{
  id?: string
  placement?: PopoverPlacement
  showArrow?: boolean
  role?: 'dialog' | 'menu' | 'listbox' | 'tooltip' | 'alertdialog' | 'tree'
  disableAnimation?: boolean
}>(), {
  placement: 'bottom',
  role: 'dialog',
})

const autoId = useId()
const resolvedId = props.id || `popover-${autoId}`
const popoverRef = ref<HTMLElement | null>(null)

const controlled = open.value !== undefined

onMounted(() => {
  if (open.value && popoverRef.value) {
    try { popoverRef.value.showPopover() } catch {}
  }
})

watch(open, (val) => {
  if (!popoverRef.value) return
  try {
    if (val && !popoverRef.value.matches(':popover-open')) {
      popoverRef.value.showPopover()
    } else if (!val && popoverRef.value.matches(':popover-open')) {
      popoverRef.value.hidePopover()
    }
  } catch {}
})

function handleTriggerClick(e: Event) {
  if (open.value === undefined) return
  e.preventDefault()
  open.value = !open.value
}

function handleToggle(e: Event) {
  const toggleEvent = e as ToggleEvent
  open.value = toggleEvent.newState === 'open'
}
</script>

<template>
  <button
    type="button"
    class="popover-trigger"
    :popovertarget="!controlled ? resolvedId : undefined"
    :aria-controls="resolvedId"
    :aria-haspopup="(role as any)"
    :aria-expanded="controlled ? Boolean(open) : undefined"
    @click="handleTriggerClick"
  >
    <slot name="trigger" />
  </button>
  <div
    :id="resolvedId"
    ref="popoverRef"
    class="popover"
    :popover="controlled ? 'manual' : 'auto'"
    :role="role"
    :data-placement="placement"
    :data-disable-animation="disableAnimation || undefined"
    @toggle="handleToggle"
  >
    <span v-if="showArrow" class="popover-arrow" aria-hidden="true" />
    <slot />
  </div>
</template>
