<script setup lang="ts">
import {
  computed,
  ref,
  useId,
  onMounted,
  onBeforeUnmount,
  watchEffect,
} from 'vue'
import { cls, bindStepper } from '@umstack/core'
import type { StepperOptions } from '@umstack/core'
import '@umstack/core/css/stepper'
defineOptions({ inheritAttrs: false })
type Props = StepperOptions & { class?: string }
const p = defineProps<Props>()
const slots = defineSlots<{ default?: () => unknown }>()
const id = useId()
const root = ref<HTMLElement>()
let binding: ReturnType<typeof bindStepper> | undefined
onMounted(() => {
  binding = bindStepper(root.value!, () => p)
})
watchEffect(() => {
  p.activeStep
  p.disabled
  p.error
  p.orientation
  binding?.sync()
})
onBeforeUnmount(() => binding?.dispose())
</script>
<template>
  <nav
    ref="root"
    :class="cls('stepper', p.class)"
    :aria-label="p.label ?? 'Progress'"
    :data-orientation="p.orientation"
    :data-disabled="p.disabled || undefined"
    :data-disable-animation="p.disableAnimation ? '' : undefined"
  >
    <ol class="stepper-list">
      <slot />
    </ol>
  </nav>
</template>
