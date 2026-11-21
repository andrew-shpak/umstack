<script setup lang="ts">
import '@umstack/core/css/drawer'
import { xIcon } from '@umstack/core'
import type { DrawerSize, DrawerPlacement } from '@umstack/core/types'
import { useDialogBinding } from './dialog-binding'
import type { VueDialogProps } from './dialog-binding'

const open = defineModel<boolean>('open')
const emit = defineEmits<{ close: [event: Event] }>()

const props = withDefaults(defineProps<VueDialogProps & {
  placement?: DrawerPlacement
  size?: DrawerSize
  noDismiss?: boolean
  hideCloseButton?: boolean
  disableAnimation?: boolean
}>(), {
  placement: 'right',
  restoreFocus: true,
})

useDialogBinding('drawer', open, props, () => ({
  dismissable: !props.noDismiss,
  keyboardDismissDisabled: props.noDismiss,
}), event => emit('close', event))
</script>

<template>
  <dialog
    ref="dialogRef"
    class="drawer"
    aria-modal="true"
    :aria-label="ariaLabel"
    :aria-labelledby="ariaLabelledby"
    :aria-describedby="ariaDescribedby"
    :data-placement="placement"
    :data-size="size"
    :data-disable-animation="disableAnimation || undefined"
  >
    <button
      v-if="!hideCloseButton"
      type="button"
      class="drawer-close"
      aria-label="Close"
      data-dialog-close
    >
      <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path :d="xIcon" /></svg>
    </button>
    <slot />
  </dialog>
</template>
