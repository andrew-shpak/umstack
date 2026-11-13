<script setup lang="ts">
import { useId } from 'vue'
import { mergeAriaIds } from '@umstack/core'
const fieldId = useId()

import '@umstack/core/css/textarea'
import { xIcon } from '@umstack/core'
import type { InputVariant, SemanticColor, Size, Radius, LabelPlacement } from '@umstack/core/types'
import { computed, ref } from 'vue'

const model = defineModel<string>()

const props = withDefaults(defineProps<{
  ariaLabel?: string
  ariaLabelledby?: string
  ariaDescribedby?: string
  variant?: InputVariant
  color?: SemanticColor
  size?: Size
  radius?: Radius
  name?: string
  placeholder?: string
  label?: string
  labelPlacement?: LabelPlacement
  description?: string
  errorMessage?: string
  rows?: number
  disabled?: boolean
  readOnly?: boolean
  required?: boolean
  clearable?: boolean
  minLength?: number
  maxLength?: number
}>(), {
  labelPlacement: 'inside',
  clearable: true,
})

const textareaRef = ref<HTMLTextAreaElement | null>(null)

const isInside = computed(() => props.labelPlacement === 'inside')
const isInvalid = computed(() => !!props.errorMessage)

function onInput(event: Event) {
  model.value = (event.target as HTMLTextAreaElement).value
}

function clear() {
  model.value = ''
  textareaRef.value?.focus()
}
</script>

<template>
  <div
    class="textarea-wrapper"
    :data-variant="variant"
    :data-color="color"
    :data-size="size"
    :data-radius="radius"
    :data-label-placement="labelPlacement"
    :data-disabled="disabled || undefined"
    :data-required="required || undefined"
    :data-invalid="isInvalid || undefined"
  >
    <label :for="fieldId" v-if="label && !isInside" class="textarea-label">{{ label }}</label>
    <div class="textarea-field-wrapper">
      <label :for="fieldId" v-if="label && isInside" class="textarea-label">{{ label }}</label>
      <div class="textarea-inner-wrapper">
        <slot name="start" />
        <textarea
        :id="fieldId"
        :aria-label="ariaLabel"
        :aria-labelledby="ariaLabelledby"
        :aria-describedby="mergeAriaIds(ariaDescribedby, (errorMessage || description) ? `${fieldId}-helper` : undefined)"
          ref="textareaRef"
          class="textarea"
          :name="name"
          :value="model"
          :placeholder="placeholder"
          :rows="rows"
          :disabled="disabled || undefined"
          :readonly="readOnly || undefined"
          :required="required || undefined"
          :minlength="minLength"
          :maxlength="maxLength"
          :aria-invalid="isInvalid || undefined"
          @input="onInput"
        />
        <button
          v-if="clearable && !disabled && !readOnly"
          type="button"
          class="clear-button"
          aria-label="Clear textarea"
          @click="clear"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path :d="xIcon" /></svg>
        </button>
        <slot name="end" />
      </div>
    </div>
    <div v-if="errorMessage || description" class="input-helper" :id="`${fieldId}-helper`">
      <p v-if="errorMessage" class="input-error">{{ errorMessage }}</p>
      <p v-else-if="description" class="input-description">{{ description }}</p>
    </div>
  </div>
</template>
