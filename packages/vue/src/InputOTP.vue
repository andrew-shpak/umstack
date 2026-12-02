<script setup lang="ts">
import '@umstack/core/css/input-otp'
import type { SemanticColor, Size } from '@umstack/core/types'
import { ref, computed, watch } from 'vue'

const model = defineModel<string>({ default: '' })

const props = withDefaults(defineProps<{
  color?: SemanticColor
  size?: Size
  length?: number
  disabled?: boolean
  readOnly?: boolean
}>(), {
  length: 6,
})

const inputRefs = ref<HTMLInputElement[]>([])

const cells = computed(() => {
  const val = model.value || ''
  return Array.from({ length: props.length }, (_, i) => val[i] || '')
})

function setRef(el: any, i: number) {
  if (el) inputRefs.value[i] = el as HTMLInputElement
}

function onInput(index: number, event: Event) {
  const target = event.target as HTMLInputElement
  const digit = target.value

  if (digit && !/^\d$/.test(digit)) {
    target.value = cells.value[index]
    return
  }

  const chars = (model.value || '').split('')
  while (chars.length < props.length) chars.push('')
  chars[index] = digit
  model.value = chars.join('').replace(/\s+$/, '')

  if (digit && index < props.length - 1) {
    inputRefs.value[index + 1]?.focus()
  }
}

function onKeydown(index: number, event: KeyboardEvent) {
  if (event.key === 'Backspace') {
    if (props.disabled || props.readOnly) return
    const val = model.value || ''
    if (!val[index] && index > 0) {
      const chars = val.split('')
      while (chars.length < props.length) chars.push('')
      chars[index - 1] = ''
      model.value = chars.join('').replace(/\s+$/, '')
      inputRefs.value[index - 1]?.focus()
      event.preventDefault()
    }
  } else if (event.key === 'ArrowLeft' && index > 0) {
    inputRefs.value[index - 1]?.focus()
  } else if (event.key === 'ArrowRight' && index < props.length - 1) {
    inputRefs.value[index + 1]?.focus()
  }
}

function onPaste(event: ClipboardEvent) {
  event.preventDefault()
  if (props.disabled || props.readOnly) return
  const data = event.clipboardData?.getData('text') || ''
  const digits = data.replace(/\D/g, '').slice(0, props.length)
  // Pasted text without digits must not erase the code already entered.
  if (!digits) return
  model.value = digits
  const focusIndex = Math.min(digits.length, props.length - 1)
  inputRefs.value[focusIndex]?.focus()
}

function onFocus(event: FocusEvent) {
  ;(event.target as HTMLInputElement).select()
}
</script>

<template>
  <div
    class="input-otp"
    role="group"
    aria-label="One-time password"
    :data-color="color"
    :data-size="size"
    :data-disabled="disabled ? 'true' : undefined"
  >
    <input
      v-for="(cell, i) in cells"
      :key="i"
      :ref="(el) => setRef(el, i)"
      class="input-otp-cell"
      type="text"
      inputmode="numeric"
      :maxlength="1"
      pattern="[0-9]"
      :autocomplete="i === 0 ? 'one-time-code' : 'off'"
      :aria-label="`Digit ${i + 1} of ${length}`"
      :value="cell"
      :disabled="disabled || undefined"
      :readonly="readOnly || undefined"
      @input="onInput(i, $event)"
      @keydown="onKeydown(i, $event)"
      @paste="onPaste"
      @focus="onFocus"
    />
  </div>
</template>
