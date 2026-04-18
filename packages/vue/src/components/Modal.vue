<script setup lang="ts">
import '@umstack/core/css/modal'
import type {
  ModalSize,
  ModalRadius,
  ModalPlacement,
  Shadow,
  ModalBackdrop,
  ModalScrollBehavior,
} from '@umstack/core'
import { ref, onMounted } from 'vue'

defineProps<{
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
}>()

const open = defineModel<boolean>('open')

const elRef = ref<HTMLElement | null>(null)

onMounted(() => {
  const el = elRef.value
  if (!el) return

  el.addEventListener('um-open-change', ((e: CustomEvent) => {
    open.value = e.detail.open
  }) as EventListener)
})
</script>

<template>
  <um-modal
    ref="elRef"
    :open="open || undefined"
    :size
    :radius
    :placement
    :shadow
    :backdrop
    :scroll-behavior="scrollBehavior"
    :no-dismiss="noDismiss || undefined"
    :no-keyboard-dismiss="noKeyboardDismiss || undefined"
    :hide-close-button="hideCloseButton || undefined"
    :disable-animation="disableAnimation || undefined"
  >
    <slot />
  </um-modal>
</template>
