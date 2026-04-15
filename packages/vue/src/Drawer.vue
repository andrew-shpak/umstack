<script setup lang="ts">
import '@umstack/core/css/drawer'
import { xIcon } from '@umstack/core'
import type { DrawerSize, DrawerPlacement } from '@umstack/core/types'
import { ref, watch, onMounted } from 'vue'

const open = defineModel<boolean>('open')

const props = withDefaults(defineProps<{
  placement?: DrawerPlacement
  size?: DrawerSize
  noDismiss?: boolean
  hideCloseButton?: boolean
  disableAnimation?: boolean
}>(), {
  placement: 'right',
})

const dialogRef = ref<HTMLDialogElement | null>(null)

onMounted(() => {
  if (open.value && dialogRef.value && !dialogRef.value.open) {
    dialogRef.value.showModal()
  }
})

watch(open, (val) => {
  if (!dialogRef.value) return
  if (val) {
    if (!dialogRef.value.open) {
      dialogRef.value.showModal()
    }
  } else {
    if (dialogRef.value.open) {
      dialogRef.value.close()
    }
  }
})

function handleCancel(event: Event) {
  if (props.noDismiss) {
    event.preventDefault()
    return
  }
  event.preventDefault()
  open.value = false
}

function handleBackdropClick(event: MouseEvent) {
  if (props.noDismiss) return
  if (event.target === dialogRef.value) {
    open.value = false
  }
}

function closeDrawer() {
  open.value = false
}
</script>

<template>
  <dialog
    ref="dialogRef"
    class="drawer"
    :data-placement="placement"
    :data-size="size"
    :data-disable-animation="disableAnimation || undefined"
    @cancel="handleCancel"
    @click="handleBackdropClick"
  >
    <button
      v-if="!hideCloseButton"
      type="button"
      class="drawer-close"
      aria-label="Close"
      @click="closeDrawer"
    >
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path :d="xIcon" /></svg>
    </button>
    <slot />
  </dialog>
</template>
