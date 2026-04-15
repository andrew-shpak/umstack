<script setup lang="ts">
import '@umstack/core/css/modal'
import { xIcon } from '@umstack/core'
import type {
  ModalSize,
  ModalRadius,
  ModalPlacement,
  Shadow,
  ModalBackdrop,
  ModalScrollBehavior,
} from '@umstack/core/types'
import { ref, watch, onMounted } from 'vue'

const open = defineModel<boolean>('open')

const props = withDefaults(defineProps<{
  size?: ModalSize
  radius?: ModalRadius
  placement?: ModalPlacement
  shadow?: Shadow
  backdrop?: ModalBackdrop
  scrollBehavior?: ModalScrollBehavior
  noDismiss?: boolean
  noKeyboardDismiss?: boolean
  hideCloseButton?: boolean
  disableAnimation?: boolean
}>(), {
  placement: 'auto',
  backdrop: 'opaque',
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

function handleClose() {
  open.value = false
}

function handleCancel(event: Event) {
  if (props.noKeyboardDismiss || props.noDismiss) {
    event.preventDefault()
    return
  }
  open.value = false
}

function handleBackdropClick(event: MouseEvent) {
  if (props.noDismiss) return
  if (event.target === dialogRef.value) {
    open.value = false
  }
}

function closeModal() {
  open.value = false
}
</script>

<template>
  <dialog
    ref="dialogRef"
    class="modal"
    :data-size="size"
    :data-radius="radius"
    :data-placement="placement"
    :data-shadow="shadow"
    :data-backdrop="backdrop"
    :data-scroll-behavior="scrollBehavior"
    :data-disable-animation="disableAnimation || undefined"
    :data-has-close-button="!hideCloseButton ? 'true' : undefined"
    @close="handleClose"
    @cancel="handleCancel"
    @click="handleBackdropClick"
  >
    <button
      v-if="!hideCloseButton"
      type="button"
      class="modal-close-btn"
      aria-label="Close"
      @click="closeModal"
    >
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path :d="xIcon" /></svg>
    </button>
    <slot />
  </dialog>
</template>
