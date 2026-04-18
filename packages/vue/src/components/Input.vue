<script setup lang="ts">
import '@umstack/core/css/input'
import type { InputVariant, SemanticColor, Size, Radius, LabelPlacement } from '@umstack/core'
import { ref, onMounted } from 'vue'

defineProps<{
  variant?: InputVariant
  color?: SemanticColor
  size?: Size
  radius?: Radius
  type?: string
  name?: string
  placeholder?: string
  label?: string
  labelPlacement?: LabelPlacement
  description?: string
  errorMessage?: string
  disabled?: boolean
  readOnly?: boolean
  required?: boolean
  noClear?: boolean
  autoComplete?: string
}>()

const emit = defineEmits<{
  clear: []
}>()

const model = defineModel<string>()

const elRef = ref<HTMLElement | null>(null)

onMounted(() => {
  const el = elRef.value
  if (!el) return

  el.addEventListener('um-value-change', ((e: CustomEvent) => {
    model.value = e.detail.value
  }) as EventListener)

  el.addEventListener('um-clear', (() => {
    emit('clear')
  }) as EventListener)
})
</script>

<template>
  <um-input
    ref="elRef"
    :variant
    :color
    :size
    :radius
    :type
    :name
    :placeholder
    :label
    :label-placement="labelPlacement"
    :description
    :error-message="errorMessage"
    :disabled="disabled || undefined"
    :readonly="readOnly || undefined"
    :required="required || undefined"
    :clearable="noClear ? 'false' : undefined"
    :autocomplete="autoComplete"
    :value="model"
  >
    <slot />
  </um-input>
</template>
