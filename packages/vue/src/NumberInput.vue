<script setup lang="ts">
import { useId } from 'vue'
import { mergeAriaIds } from '@umstack/core'
const fieldId = useId()

import '@umstack/core/css/number-input'
import type { InputVariant, SemanticColor, Size, Radius, LabelPlacement } from '@umstack/core/types'
import { ref, computed } from 'vue'

const props = withDefaults(defineProps<{
  ariaLabel?: string
  ariaLabelledby?: string
  ariaDescribedby?: string
  variant?: InputVariant
  color?: SemanticColor
  size?: Size
  radius?: Radius
  labelPlacement?: LabelPlacement
  name?: string
  modelValue?: string
  min?: number
  max?: number
  step?: number
  placeholder?: string
  label?: string
  description?: string
  errorMessage?: string
  disabled?: boolean
  readOnly?: boolean
  required?: boolean
  hideStepper?: boolean
  fullWidth?: boolean
}>(), {
  variant: 'flat',
  color: 'default',
  size: 'md',
  labelPlacement: 'outside',
  step: 1,
  disabled: false,
  readOnly: false,
  required: false,
  hideStepper: false,
  fullWidth: true,
})

const emit = defineEmits<{
  'update:modelValue': [value: string]
}>()

const inputEl = ref<HTMLInputElement | null>(null)

const isInvalid = computed(() => !!props.errorMessage)

function onInput(e: Event) {
  emit('update:modelValue', (e.target as HTMLInputElement).value)
}

function getStepPrecision(step: number): number {
  const [, decimal = ''] = String(step).split('.')
  return decimal.length
}

function handleStep(direction: 1 | -1) {
  const input = inputEl.value
  if (!input || input.disabled || input.readOnly) return

  const currentValue = parseFloat(input.value) || props.min || 0
  const precision = getStepPrecision(props.step)
  let nextValue = Number((currentValue + direction * props.step).toFixed(precision))

  if (props.min !== undefined) nextValue = Math.max(nextValue, props.min)
  if (props.max !== undefined) nextValue = Math.min(nextValue, props.max)

  input.value = String(nextValue)
  input.focus()
  emit('update:modelValue', String(nextValue))
}
</script>

<template>
  <div
    class="number-input-wrapper"
    :data-variant="variant"
    :data-color="color"
    :data-size="size"
    :data-radius="radius"
    :data-label-placement="labelPlacement"
    :data-disabled="disabled ? 'true' : undefined"
    :data-required="required ? 'true' : undefined"
    :data-invalid="isInvalid ? 'true' : undefined"
    :data-full-width="fullWidth ? 'true' : undefined"
  >
    <label :for="fieldId" v-if="label && labelPlacement !== 'inside'" class="number-input-label">{{ label }}</label>
    <div class="number-input-field-wrapper">
      <label :for="fieldId" v-if="label && labelPlacement === 'inside'" class="number-input-label">{{ label }}</label>
      <div class="number-input-inner-wrapper">
        <slot name="startContent" />
        <input
        :id="fieldId"
        :aria-label="ariaLabel"
        :aria-labelledby="ariaLabelledby"
        :aria-describedby="mergeAriaIds(ariaDescribedby, (errorMessage || description) ? `${fieldId}-helper` : undefined)"
          ref="inputEl"
          class="number-input"
          type="text"
          inputmode="decimal"
          :name="name"
          :value="modelValue"
          :placeholder="placeholder"
          :disabled="disabled"
          :readonly="readOnly"
          :required="required"
          autocomplete="off"
          :aria-invalid="isInvalid || undefined"
          :min="min"
          :max="max"
          :step="step"
          @input="onInput"
        />
        <slot name="endContent" />
        <div v-if="!hideStepper && !readOnly" class="number-input-stepper-wrapper">
          <button
            type="button"
            class="number-input-stepper"
            aria-label="Increase value"
            :disabled="disabled"
            @click="handleStep(1)"
          >
            <svg class="number-input-stepper-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.25" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M6 14l6-6 6 6" />
            </svg>
          </button>
          <button
            type="button"
            class="number-input-stepper"
            aria-label="Decrease value"
            :disabled="disabled"
            @click="handleStep(-1)"
          >
            <svg class="number-input-stepper-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.25" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M6 10l6 6 6-6" />
            </svg>
          </button>
        </div>
      </div>
    </div>
    <div v-if="errorMessage || description" class="input-helper" :id="`${fieldId}-helper`">
      <p v-if="errorMessage" class="input-error">{{ errorMessage }}</p>
      <p v-else-if="description" class="input-description">{{ description }}</p>
    </div>
  </div>
</template>
