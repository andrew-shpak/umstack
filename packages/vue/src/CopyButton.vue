<script setup lang="ts">
import {
  computed,
  ref,
  useId,
  onMounted,
  onBeforeUnmount,
  watchEffect,
} from 'vue'
import { cls, CopyController } from '@umstack/core'
import type { CopyButtonOptions, CopyState } from '@umstack/core'
import '@umstack/core/css/button'
import '@umstack/core/css/copy-button'
defineOptions({ inheritAttrs: false })
type Props = CopyButtonOptions & { class?: string }
const p = defineProps<Props>()
const slots = defineSlots<{}>()
const id = useId()
const state = ref<CopyState>('idle')
let controller: CopyController | undefined
onMounted(() => {
  controller = new CopyController({
    text: () => p.text,
    disabled: () => !!p.disabled,
    resetDelay: () => p.resetDelay ?? 2000,
    onStateChange: (value) => {
      state.value = value
    },
    onCopy: (text) => p.onCopy?.(text),
    onCopyError: (error, text) => p.onCopyError?.(error, text),
  })
})
watchEffect(() => {
  p.text
  p.disabled
  controller?.sync()
})
onBeforeUnmount(() => controller?.dispose())
const feedback = computed(() =>
  state.value === 'pending'
    ? (p.pendingLabel ?? 'Copying…')
    : state.value === 'copied'
      ? (p.copiedLabel ?? 'Copied')
      : state.value === 'error'
        ? (p.errorLabel ?? 'Copy failed')
        : '',
)
</script>
<template>
  <span class="copy-button-group"
    ><button
      type="button"
      :class="cls('btn', 'copy-button', p.class)"
      :title="p.title"
      :disabled="p.disabled || !p.text || state === 'pending'"
      :aria-busy="state === 'pending' || undefined"
      :aria-label="p.iconOnly ? feedback || p.label || 'Copy' : undefined"
      :aria-describedby="id"
      :data-state="state"
      :data-variant="p.variant ?? 'bordered'"
      :data-color="p.color ?? 'default'"
      :data-size="p.size ?? 'sm'"
      :data-radius="p.radius"
      :data-icon-only="p.iconOnly ? '' : undefined"
      :data-disable-animation="p.disableAnimation ? '' : undefined"
      @click="controller?.copy()"
    >
      <span class="copy-button-icons" aria-hidden="true"
        ><svg
          class="copy-button-icon copy-button-copy-icon"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
        >
          <rect x="9" y="9" width="13" height="13" rx="2" />
          <path
            d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"
          /></svg
        ><svg
          class="copy-button-icon copy-button-check-icon"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
        >
          <path d="m5 12 4 4L19 6" /></svg
        ><svg
          class="copy-button-icon copy-button-error-icon"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
        >
          <circle cx="12" cy="12" r="10" />
          <path d="M12 8v5m0 3v.01" /></svg
        ><span
          class="copy-button-icon copy-button-pending-icon btn-spinner"
        ></span></span
      ><template v-if="!p.iconOnly"
        ><span class="copy-button-label">{{
          feedback || p.label || 'Copy'
        }}</span></template
      ></button
    ><span
      :id="id"
      class="copy-button-status"
      role="status"
      aria-live="polite"
      aria-atomic="true"
      >{{ feedback }}</span
    ></span
  >
</template>
