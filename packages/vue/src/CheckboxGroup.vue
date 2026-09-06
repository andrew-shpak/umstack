<script setup lang="ts">
import { computed, onMounted, onUnmounted, provide, ref, useAttrs, useId, watch } from 'vue'
import { CheckboxGroupState } from '@umstack/core'
import type { CheckboxGroupSnapshot } from '@umstack/core'
import type { CheckboxGroupProps } from './checkbox-group-types.js'
import { checkboxGroupKey } from './checkbox-group-context.js'
import '@umstack/core/css/checkbox-group'

const props = defineProps<CheckboxGroupProps>()
defineOptions({ inheritAttrs: false })
const attrs = useAttrs()
const emit = defineEmits<{ 'update:value': [value: string[]]; valueChange: [value: string[]] }>()
const state = new CheckboxGroupState()
const version = ref(0)
const fieldset = ref<HTMLFieldSetElement>()
const noValidate = ref(false)
const id = `${useId()}-checkbox-group-helper`
const inputs = new Set<() => void>()
const snapshot = computed<CheckboxGroupSnapshot>(() => {
  version.value
  const options = { ...props, validationBehavior: props.validationBehavior ?? (noValidate.value ? 'aria' : 'native') }
  state.update(options)
  const invalid = state.invalid
  const helper = invalid ? state.error : props.description
  return { value: state.value, defaultValue: state.defaultValue, invalid, nativeError: state.nativeError,
    helper, helperId: helper ? id : undefined, options }
})
function syncInputs() { for (const sync of inputs) sync() }
function refresh() { version.value++ }
provide(checkboxGroupKey, {
  get snapshot() { return snapshot.value },
  select(value, checked) {
    snapshot.value
    const next = state.select(value, checked)
    if (!next) return
    refresh()
    emit('update:value', next)
    emit('valueChange', next)
  },
  reportInvalid() { state.reportInvalid(); refresh() },
  register(sync) { inputs.add(sync); sync(); return () => { inputs.delete(sync) } },
})
watch(snapshot, syncInputs, { flush: 'sync' })
onMounted(() => {
  const form = fieldset.value?.closest('form')
  if (!form) return
  let active = true
  const updateForm = () => { noValidate.value = form.noValidate }
  const reset = (event: Event) => queueMicrotask(() => {
    if (!active || event.defaultPrevented) return
    state.reset(); refresh()
  })
  updateForm()
  form.addEventListener('reset', reset)
  const observer = new MutationObserver(updateForm)
  observer.observe(form, { attributes: true, attributeFilter: ['novalidate'] })
  cleanup = () => { active = false; form.removeEventListener('reset', reset); observer.disconnect() }
})
let cleanup = () => {}
onUnmounted(() => { cleanup(); inputs.clear() })
</script>

<template>
  <fieldset v-bind="attrs" ref="fieldset" :class="['checkbox-group', attrs.class]" :disabled="disabled"
    :aria-describedby="[attrs['aria-describedby'], snapshot.helperId].filter(Boolean).join(' ') || undefined"
    :data-invalid="snapshot.invalid || undefined"
    :data-required="required || undefined" :data-orientation="orientation">
    <legend v-if="label" class="checkbox-group-label">{{ label }}</legend>
    <div class="checkbox-group-options"><slot /></div>
    <div v-if="snapshot.helper" :id="snapshot.helperId" class="checkbox-group-helper">{{ snapshot.helper }}</div>
  </fieldset>
</template>
