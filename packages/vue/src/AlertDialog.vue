<script setup lang="ts">
import '@umstack/core/css/alert-dialog'
import type { AlertDialogSize, ModalPlacement, ModalBackdrop } from '@umstack/core/types'
import { ref, watch, onMounted } from 'vue'

const open = defineModel<boolean>('open')

const props = withDefaults(defineProps<{
  size?: AlertDialogSize
  placement?: ModalPlacement
  backdrop?: ModalBackdrop
  noDismiss?: boolean
  noKeyboardDismiss?: boolean
  disableAnimation?: boolean
}>(), {
  size: 'sm',
  placement: 'center',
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

function handleCancel(event: Event) {
  event.preventDefault()
  if (!props.noKeyboardDismiss) {
    open.value = false
  }
}

function handleBackdropClick(event: MouseEvent) {
  if (props.noDismiss) return
  if (event.target === dialogRef.value) {
    open.value = false
  }
}
</script>

<template>
  <dialog
    ref="dialogRef"
    class="alert-dialog"
    role="alertdialog"
    :data-size="size"
    :data-placement="placement"
    :data-backdrop="backdrop"
    :data-disable-animation="disableAnimation || undefined"
    @cancel="handleCancel"
    @click="handleBackdropClick"
  >
    <slot />
  </dialog>
</template>
