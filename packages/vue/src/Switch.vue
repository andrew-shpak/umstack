<script setup lang="ts">
import '@umstack/core/css/switch'
import type { SemanticColor, Size } from '@umstack/core/types'
import { computed, onMounted, onUnmounted, ref, watchEffect } from 'vue'

const props = withDefaults(defineProps<{
  color?: SemanticColor
  size?: Size
  disableAnimation?: boolean
  id?: string
  name?: string
  value?: string
  modelValue?: boolean
  defaultChecked?: boolean
  disabled?: boolean
  readOnly?: boolean
  required?: boolean
  ariaLabel?: string
  ariaLabelledby?: string
  ariaDescribedby?: string
}>(), {
  color: 'primary',
  size: 'md',
  modelValue: undefined,
})

const emit = defineEmits<{ 'update:modelValue': [checked: boolean] }>()
const initial = props.defaultChecked ?? false
const selected = ref(initial)
const checked = computed(() => props.modelValue ?? selected.value)
const inputRef = ref<HTMLInputElement | null>(null)
const inputValue = () => props.value ?? 'on'

function sync() {
  if (!inputRef.value) return
  inputRef.value.defaultChecked = initial
  inputRef.value.checked = checked.value
}
watchEffect(sync, { flush: 'post' })
let cleanup = () => {}
onMounted(() => {
  const form = inputRef.value?.form
  if (!form) return
  let active = true
  const reset = (event: Event) => queueMicrotask(() => {
    if (!active || event.defaultPrevented) return
    selected.value = initial
    sync()
  })
  form.addEventListener('reset', reset)
  cleanup = () => { active = false; form.removeEventListener('reset', reset) }
})
onUnmounted(() => cleanup())

function onChange(event: Event) {
  if (props.disabled || props.readOnly) { sync(); return }
  const next = (event.target as HTMLInputElement).checked
  if (props.modelValue === undefined) selected.value = next
  sync()
  emit('update:modelValue', next)
}
</script>

<template>
  <label
    class="switch"
    :data-color="color"
    :data-size="size"
    :data-disabled="disabled ? 'true' : undefined"
    :data-readonly="readOnly ? 'true' : undefined"
    :data-disable-animation="disableAnimation || undefined"
  >
    <input
      ref="inputRef"
      class="switch-input"
      type="checkbox"
      role="switch"
      :id="id"
      :name="name"
      :value="inputValue()"
      :checked="checked"
      :disabled="disabled"
      :readonly="readOnly || undefined"
      :aria-readonly="readOnly ? 'true' : undefined"
      :aria-label="ariaLabel"
      :aria-labelledby="ariaLabelledby"
      :aria-describedby="ariaDescribedby"
      :required="(required && !readOnly) || undefined"
      @click="event => { if (readOnly) event.preventDefault() }"
      @change="onChange"
    />
    <span class="switch-wrapper" aria-hidden="true">
      <span v-if="$slots.start" class="switch-start-content"><slot name="start" /></span>
      <span class="switch-thumb">
        <span v-if="$slots.thumbIcon" class="switch-thumb-icon"><slot name="thumbIcon" /></span>
      </span>
      <span v-if="$slots.end" class="switch-end-content"><slot name="end" /></span>
    </span>
    <span v-if="$slots.default" class="switch-label"><slot /></span>
  </label>
</template>
