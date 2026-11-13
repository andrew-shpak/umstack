<script setup lang="ts">
import '@umstack/core/css/checkbox'
import { mergeAriaIds } from '@umstack/core'
import { computed, inject, onMounted, onUnmounted, ref, watchEffect } from 'vue'
import type { CheckboxProps } from './checkbox-types.js'
import { checkboxGroupKey } from './checkbox-group-context.js'

const props = withDefaults(defineProps<CheckboxProps>(), { modelValue: undefined, lineThrough: undefined, disableAnimation: undefined })
const emit = defineEmits<{ 'update:modelValue': [checked: boolean]; valueChange: [checked: boolean] }>()
const initial = props.defaultChecked ?? false
const value = ref(initial)
const group = inject(checkboxGroupKey, undefined)
const groupState = computed(() => group?.snapshot)
const options = computed(() => groupState.value?.options)
const resolvedDisabled = computed(() => Boolean(props.disabled || options.value?.disabled))
const resolvedReadOnly = computed(() => Boolean(props.readOnly || options.value?.readOnly))
const checked = computed(() => groupState.value ? groupState.value.value.includes(props.value ?? 'on') : props.modelValue ?? value.value)
const required = computed(() => !resolvedReadOnly.value && (props.required || (options.value?.required
  && options.value.validationBehavior === 'native' && !groupState.value?.value.length)))

const inputRef = ref<HTMLInputElement | null>(null)

function sync() {
  const input = inputRef.value
  if (!input) return
  input.defaultChecked = groupState.value ? groupState.value.defaultValue.includes(props.value ?? 'on') : initial
  input.checked = checked.value
  input.indeterminate = Boolean(props.indeterminate)
  input.disabled = resolvedDisabled.value
  input.required = Boolean(required.value)
  input.setCustomValidity(resolvedReadOnly.value ? '' : groupState.value?.nativeError ?? '')
}
watchEffect(sync, { flush: 'post' })
let cleanup = () => {}
onMounted(() => {
  if (group) { cleanup = group.register(sync); return }
  const form = inputRef.value?.form
  if (!form) return
  let active = true
  const reset = (event: Event) => queueMicrotask(() => {
    if (!active || event.defaultPrevented) return
    value.value = initial; sync()
  })
  form.addEventListener('reset', reset)
  cleanup = () => { active = false; form.removeEventListener('reset', reset) }
})
onUnmounted(() => cleanup())

function onChange(event: Event) {
  const input = event.target as HTMLInputElement
  if (resolvedDisabled.value || resolvedReadOnly.value) { sync(); return }
  const next = input.checked
  if (group) group.select(input.value, next)
  else {
    if (props.modelValue === undefined) value.value = next
    emit('update:modelValue', next)
  }
  emit('valueChange', next)
  sync()
}
</script>

<template>
  <label
    class="checkbox"
    :data-color="color ?? options?.color"
    :data-size="size ?? options?.size"
    :data-radius="radius ?? options?.radius"
    :data-line-through="(lineThrough ?? options?.lineThrough) || undefined"
    :data-disable-animation="(disableAnimation ?? options?.disableAnimation) || undefined"
  >
    <span class="checkbox-icon-wrapper">
      <input
        ref="inputRef"
        :aria-label="$attrs['aria-label'] as string | undefined"
        :aria-labelledby="$attrs['aria-labelledby'] as string | undefined"
        class="checkbox-input"
        type="checkbox"
        :name="options?.name ?? name"
        :value="props.value"
        :checked="checked"
        :disabled="resolvedDisabled || undefined"
        :readonly="resolvedReadOnly || undefined"
        :required="required || undefined"
        :aria-checked="indeterminate ? 'mixed' : undefined"
        :aria-readonly="resolvedReadOnly || undefined"
        :aria-required="options?.required && options.validationBehavior === 'aria' || undefined"
        :aria-invalid="groupState?.invalid || undefined"
        :aria-describedby="mergeAriaIds($attrs['aria-describedby'] as string | undefined, groupState?.helperId)"
        @click="event => { if (resolvedReadOnly) event.preventDefault() }"
        @invalid="group?.reportInvalid()"
        @change="onChange"
      />
      <span class="checkbox-icon" aria-hidden="true">
        <slot name="icon">
          <svg
            viewBox="0 0 24 24"
            width="1em"
            height="1em"
            fill="none"
            stroke="currentColor"
            stroke-width="3"
          >
            <polyline points="4 12 10 18 20 6" />
          </svg>
        </slot>
      </span>
    </span>
    <span v-if="$slots.default" class="checkbox-label"><slot /></span>
  </label>
</template>
