<script setup lang="ts">
import { computed, nextTick, onMounted, onUnmounted, onUpdated, ref, shallowRef, useAttrs, useId } from 'vue'
import { DateFieldState, dateSegmentKey, mergeAriaIds, parseDateValue, xIcon } from '@umstack/core'
import type { DateSegment, DateSegmentType } from '@umstack/core'
import type { DateInputProps } from './date-collection-types.js'
import '@umstack/core/css/date-input'

defineOptions({ inheritAttrs: false })

const props = withDefaults(defineProps<DateInputProps>(), {
  labelPlacement: 'outside',
  fullWidth: true,
})
const emit = defineEmits<{
  'update:value': [value: string]
  valueChange: [value: string]
}>()
defineSlots<{
  startContent?: () => unknown
  endContent?: () => unknown
}>()

const attrs = useAttrs()
const id = `${useId()}-date-input`
const rootRef = ref<HTMLDivElement | null>(null)
const proxyRef = ref<HTMLInputElement | null>(null)
const version = ref(0)
const noValidate = ref(false)
const showValidation = ref(false)
const editing = shallowRef<{ type: string; text: string } | undefined>(undefined)
const state = new DateFieldState({ ...props })

const view = computed(() => {
  version.value
  state.sync({ ...props })
  const behavior = props.validationBehavior ?? (noValidate.value ? 'aria' : 'native')
  const validation = props.errorMessage || state.validationMessage
  const error = props.errorMessage || (showValidation.value || behavior === 'aria' ? validation : '')
  const description = props.description ?? (state.empty ? props.placeholder : undefined)
  const segments = state.segments
  const firstEditable = segments.find(segment => segment.editable)?.type
  const fieldName = props.ariaLabel || (attrs['aria-label'] as string | undefined) || props.label || 'Date'
  const described = mergeAriaIds(
    props.ariaDescribedby,
    attrs['aria-describedby'] as string | undefined,
    description ? `${id}-description` : undefined,
    error ? `${id}-error` : undefined,
  )
  return {
    behavior,
    validation,
    error,
    description,
    segments,
    firstEditable,
    fieldName,
    described,
    empty: state.empty,
    serializedValue: state.serializedValue,
  }
})

function syncProxy() {
  const proxy = proxyRef.value
  if (!proxy) return
  const behavior = props.validationBehavior ?? (noValidate.value ? 'aria' : 'native')
  const validation = props.errorMessage || state.validationMessage
  proxy.value = state.serializedValue
  proxy.required = behavior === 'native' && Boolean(props.required)
  proxy.setCustomValidity(behavior === 'native' ? validation : '')
}

function notify(value?: string) {
  syncProxy()
  version.value++
  if (value !== undefined) {
    emit('update:value', value)
    emit('valueChange', value)
  }
}

function focusFirst() {
  rootRef.value?.querySelector<HTMLInputElement>('[data-segment]')?.focus()
}

async function moveSegment(input: HTMLInputElement, direction: number) {
  await nextTick()
  const fields = [...(rootRef.value?.querySelectorAll<HTMLInputElement>('[data-segment]') ?? [])]
  fields[fields.indexOf(input) + direction]?.focus()
}

function onFocusout(event: FocusEvent) {
  if (event.relatedTarget instanceof Node && rootRef.value?.contains(event.relatedTarget)) return
  queueMicrotask(() => {
    if (rootRef.value && !rootRef.value.contains(document.activeElement)) {
      showValidation.value = true
      version.value++
    }
  })
}

function onSegmentFocus(event: FocusEvent) {
  ;(event.target as HTMLInputElement | null)?.select()
}

function onSegmentBlur() {
  editing.value = undefined
  version.value++
}

function onSegmentInput(segment: DateSegment, event: Event) {
  const input = event.target as HTMLInputElement
  editing.value = { type: segment.type, text: input.value }
  showValidation.value = true
  const result = state.input(segment.type as DateSegmentType, input.value)
  notify(result.value)
  if (result.advance) void moveSegment(input, 1)
}

function onSegmentKeydown(segment: DateSegment, event: KeyboardEvent) {
  if (event.altKey || event.ctrlKey || event.metaKey) return
  const input = event.target as HTMLInputElement
  const rtl = getComputedStyle(input).direction === 'rtl'
  const result = dateSegmentKey(state, segment.type as DateSegmentType, event.key, rtl)
  if (!result.handled) return
  event.preventDefault()
  editing.value = undefined
  showValidation.value = true
  notify(result.value)
  if (result.move) void moveSegment(input, result.move)
  else void nextTick(() => (document.activeElement as HTMLInputElement | null)?.select?.())
}

function onSegmentPaste(event: ClipboardEvent) {
  const value = event.clipboardData?.getData('text').trim()
  if (!value || !parseDateValue(value) || props.disabled || props.readOnly) return
  event.preventDefault()
  editing.value = undefined
  notify(state.setValue(value))
}

async function onClear() {
  editing.value = undefined
  showValidation.value = true
  notify(state.clear())
  await nextTick()
  focusFirst()
}

async function onProxyInvalid(event: Event) {
  event.preventDefault()
  showValidation.value = true
  version.value++
  await nextTick()
  focusFirst()
}

let cleanupForm = () => {}

onMounted(() => {
  const form = rootRef.value?.closest('form')
  if (form) {
    let active = true
    const updateNoValidate = () => {
      noValidate.value = form.noValidate
      syncProxy()
    }
    const onReset = (event: Event) => {
      setTimeout(() => {
        if (event.defaultPrevented || !active) return
        editing.value = undefined
        state.reset()
        showValidation.value = false
        syncProxy()
        version.value++
      }, 0)
    }
    updateNoValidate()
    form.addEventListener('reset', onReset)
    const observer = new MutationObserver(updateNoValidate)
    observer.observe(form, { attributes: true, attributeFilter: ['novalidate'] })
    cleanupForm = () => {
      active = false
      form.removeEventListener('reset', onReset)
      observer.disconnect()
    }
  }
  syncProxy()
})

onUpdated(() => {
  syncProxy()
})

onUnmounted(() => {
  cleanupForm()
})
</script>

<template>
  <div
    v-bind="attrs"
    ref="rootRef"
    :class="['date-input date-picker-wrapper', attrs.class]"
    :data-variant="variant"
    :data-color="color"
    :data-size="size"
    :data-radius="radius"
    :data-label-placement="labelPlacement"
    :data-full-width="fullWidth ? 'true' : undefined"
    :data-has-value="!view.empty ? 'true' : undefined"
    :data-disabled="disabled ? 'true' : undefined"
    :data-required="required ? 'true' : undefined"
    :data-invalid="view.error ? 'true' : undefined"
    @focusout="onFocusout"
  >
    <label
      v-if="label && labelPlacement !== 'inside'"
      class="date-picker-label"
      :id="`${id}-label`"
      :for="view.firstEditable ? `${id}-${view.firstEditable}` : undefined"
    >{{ label }}</label>

    <div class="date-picker-field-wrapper">
      <label
        v-if="label && labelPlacement === 'inside'"
        class="date-picker-label"
        :id="`${id}-label`"
        :for="view.firstEditable ? `${id}-${view.firstEditable}` : undefined"
      >{{ label }}</label>

      <div class="date-picker-field">
        <span class="date-input-start"><slot name="startContent" /></span>

        <div
          class="date-input-segments"
          role="group"
          :aria-label="ariaLabelledby ? undefined : view.fieldName"
          :aria-labelledby="ariaLabelledby"
        >
          <template v-for="(segment, index) in view.segments" :key="segment.editable ? segment.type : `${segment.type}-${index}`">
            <input
              v-if="segment.editable"
              type="text"
              :id="`${id}-${segment.type}`"
              class="date-input-segment"
              :data-segment="segment.type"
              role="spinbutton"
              :inputmode="segment.type === 'dayPeriod' ? 'text' : 'numeric'"
              autocomplete="off"
              :value="editing?.type === segment.type ? editing.text : segment.text"
              :placeholder="segment.placeholder"
              :size="Math.max(segment.placeholder?.length ?? 2, segment.text.length)"
              :maxlength="segment.type === 'dayPeriod' ? 16 : String(segment.max).length"
              :disabled="disabled"
              :readonly="readOnly"
              :aria-label="`${view.fieldName} ${segment.label}`"
              :aria-describedby="view.described"
              :aria-invalid="view.error ? 'true' : 'false'"
              :aria-valuemin="segment.min"
              :aria-valuemax="segment.max"
              :aria-valuenow="segment.value"
              :aria-valuetext="segment.valueText || 'Empty'"
              @focus="onSegmentFocus"
              @blur="onSegmentBlur"
              @input="onSegmentInput(segment, $event)"
              @keydown="onSegmentKeydown(segment, $event)"
              @paste="onSegmentPaste"
            />
            <span v-else aria-hidden="true">{{ segment.text }}</span>
          </template>
        </div>

        <button
          v-if="clearable && !view.empty"
          type="button"
          class="date-picker-clear-btn"
          aria-label="Clear date"
          :disabled="disabled || readOnly"
          @click="onClear"
        >
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path :d="xIcon" />
          </svg>
        </button>

        <span class="date-input-end"><slot name="endContent" /></span>
      </div>
    </div>

    <input
      ref="proxyRef"
      type="text"
      class="date-input-proxy"
      :name="name"
      :value="view.serializedValue"
      :tabindex="-1"
      aria-hidden="true"
      :disabled="disabled"
      :readonly="readOnly"
      :required="view.behavior === 'native' && required"
      @invalid="onProxyInvalid"
    />

    <p v-if="view.description" :id="`${id}-description`" class="date-picker-description">{{ view.description }}</p>
    <p :id="`${id}-error`" class="date-picker-error" aria-live="polite" :hidden="!view.error">{{ view.error }}</p>
  </div>
</template>
