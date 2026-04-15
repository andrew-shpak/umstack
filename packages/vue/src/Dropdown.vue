<script setup lang="ts">
import '@umstack/core/css/dropdown'
import { ref, watch, onMounted, useId } from 'vue'

const open = defineModel<boolean>('open')

const props = withDefaults(defineProps<{
  disableAnimation?: boolean
}>(), {})

const autoId = useId()
const id = `dropdown-${autoId}`
const triggerId = `dropdown-trigger-${autoId}`
const menuRef = ref<HTMLElement | null>(null)

const controlled = open.value !== undefined

onMounted(() => {
  if (open.value && menuRef.value) {
    try { menuRef.value.showPopover() } catch {}
  }
})

watch(open, (val) => {
  if (!menuRef.value) return
  try {
    if (val && !menuRef.value.matches(':popover-open')) {
      menuRef.value.showPopover()
    } else if (!val && menuRef.value.matches(':popover-open')) {
      menuRef.value.hidePopover()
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
    :id="triggerId"
    type="button"
    class="dropdown-trigger"
    :popovertarget="!controlled ? id : undefined"
    :aria-controls="id"
    aria-haspopup="menu"
    :aria-expanded="controlled ? Boolean(open) : undefined"
    @click="handleTriggerClick"
  >
    <slot name="trigger" />
  </button>
  <div
    :id="id"
    ref="menuRef"
    class="dropdown"
    :popover="controlled ? 'manual' : 'auto'"
    role="menu"
    :aria-labelledby="triggerId"
    :data-disable-animation="disableAnimation || undefined"
    @toggle="handleToggle"
  >
    <slot />
  </div>
</template>
