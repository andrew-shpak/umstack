<script setup lang="ts">
import '@umstack/core/css/select'
import { ref, computed, watch, onMounted, onUnmounted, useId } from 'vue'
import { xIcon } from '@umstack/core'
import type { InputVariant, SemanticColor, Size, Radius, LabelPlacement, SelectOption } from '@umstack/core'

const props = withDefaults(defineProps<{
  variant?: InputVariant
  color?: SemanticColor
  size?: Size
  radius?: Radius
  labelPlacement?: LabelPlacement
  name?: string
  label?: string
  placeholder?: string
  description?: string
  errorMessage?: string
  defaultValue?: string
  options?: SelectOption[]
  disabled?: boolean
  required?: boolean
  clearable?: boolean
}>(), {
  labelPlacement: 'outside',
  options: () => [],
})

const value = defineModel<string>('value', { default: '' })
const emit = defineEmits<{
  selectionChange: [value: string, label: string]
}>()

const autoId = useId()
const listboxId = `select-listbox-${autoId}`
const anchorName = `--select-anchor-${autoId}`

const wrapperRef = ref<HTMLElement | null>(null)
const fieldRef = ref<HTMLElement | null>(null)
const listboxRef = ref<HTMLElement | null>(null)
const isOpen = ref(false)
const activeIndex = ref(-1)

// Initialize from defaultValue
onMounted(() => {
  if (props.defaultValue && !value.value) {
    value.value = props.defaultValue
  }
})

const resolvedLabel = computed(() => {
  const val = value.value
  return props.options.find((o) => o.value === val)?.label ?? ''
})

const isInvalid = computed(() => props.errorMessage != null && props.errorMessage !== '')
const isInside = computed(() => props.labelPlacement === 'inside')

function syncPopover(show: boolean) {
  const el = listboxRef.value
  if (!el) return
  try {
    if (show && !el.matches(':popover-open')) el.showPopover()
    else if (!show && el.matches(':popover-open')) el.hidePopover()
  } catch {}
}

function open() {
  if (isOpen.value) return
  isOpen.value = true
  activeIndex.value = props.options.findIndex((o) => o.value === value.value)
  syncPopover(true)
}

function close() {
  if (!isOpen.value) return
  isOpen.value = false
  activeIndex.value = -1
  syncPopover(false)
}

function selectOption(index: number) {
  const option = props.options[index]
  if (!option || option.disabled) return
  value.value = option.value
  emit('selectionChange', option.value, option.label)
  close()
}

function clearSelection() {
  value.value = ''
  emit('selectionChange', '', '')
  close()
  fieldRef.value?.focus()
}

function handleFieldClick() {
  if (props.disabled) return
  if (isOpen.value) close()
  else open()
}

function handleFocusOut() {
  requestAnimationFrame(() => {
    if (wrapperRef.value && !wrapperRef.value.contains(document.activeElement)) {
      close()
    }
  })
}

function handleKeyDown(e: KeyboardEvent) {
  if (props.disabled) return
  const opts = props.options
  switch (e.key) {
    case 'Enter':
    case ' ':
      e.preventDefault()
      if (isOpen.value && activeIndex.value >= 0) selectOption(activeIndex.value)
      else { if (isOpen.value) close(); else open() }
      break
    case 'ArrowDown':
      e.preventDefault()
      if (!isOpen.value) { open(); return }
      for (let i = activeIndex.value + 1; i < opts.length; i++) {
        if (!opts[i].disabled) { activeIndex.value = i; return }
      }
      break
    case 'ArrowUp':
      e.preventDefault()
      if (!isOpen.value) { open(); return }
      for (let i = activeIndex.value - 1; i >= 0; i--) {
        if (!opts[i].disabled) { activeIndex.value = i; return }
      }
      break
    case 'Escape':
      if (isOpen.value) { e.preventDefault(); close() }
      break
    case 'Home':
      if (isOpen.value) {
        e.preventDefault()
        for (let i = 0; i < opts.length; i++) {
          if (!opts[i].disabled) { activeIndex.value = i; return }
        }
      }
      break
    case 'End':
      if (isOpen.value) {
        e.preventDefault()
        for (let i = opts.length - 1; i >= 0; i--) {
          if (!opts[i].disabled) { activeIndex.value = i; return }
        }
      }
      break
  }
}
</script>

<template>
  <div
    ref="wrapperRef"
    class="select-wrapper"
    :data-variant="variant"
    :data-color="color"
    :data-size="size"
    :data-radius="radius"
    :data-label-placement="labelPlacement"
    :data-disabled="disabled ? 'true' : undefined"
    :data-required="required ? 'true' : undefined"
    :data-invalid="isInvalid ? 'true' : undefined"
    :data-has-value="value ? 'true' : undefined"
    @focusout="handleFocusOut"
  >
    <label v-if="label && !isInside" class="select-label">{{ label }}</label>
    <div class="select-main-wrapper">
      <input type="hidden" :name="name" :value="value" />
      <div
        ref="fieldRef"
        class="select-field-wrapper"
        :style="{ anchorName }"
        role="combobox"
        :tabindex="disabled ? -1 : 0"
        :data-open="isOpen ? 'true' : undefined"
        :aria-expanded="isOpen"
        aria-haspopup="listbox"
        :aria-controls="listboxId"
        :aria-invalid="isInvalid || undefined"
        :aria-disabled="disabled || undefined"
        @click="handleFieldClick"
        @keydown="handleKeyDown"
      >
        <label v-if="label && isInside" class="select-label">{{ label }}</label>
        <div class="select-control-row">
          <span :class="resolvedLabel ? 'select-value' : 'select-value select-placeholder'">
            {{ resolvedLabel || placeholder || '' }}
          </span>
          <span
            v-if="clearable && !disabled"
            class="select-clear"
            @mousedown.prevent.stop
            @click.stop="clearSelection"
          >
            <button type="button" class="select-clear-btn" aria-label="Clear selection" tabindex="-1">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path :d="xIcon" />
              </svg>
            </button>
          </span>
          <span class="select-icon" aria-hidden="true">
            <svg viewBox="0 0 16 16" fill="currentColor" width="1em" height="1em">
              <path d="M4.22 6.22a.75.75 0 0 1 1.06 0L8 8.94l2.72-2.72a.75.75 0 1 1 1.06 1.06l-3.25 3.25a.75.75 0 0 1-1.06 0L4.22 7.28a.75.75 0 0 1 0-1.06Z" />
            </svg>
          </span>
        </div>
      </div>
      <div
        ref="listboxRef"
        :id="listboxId"
        class="select-listbox"
        popover="manual"
        role="listbox"
        :style="{ positionAnchor: anchorName }"
      >
        <div
          v-for="(option, index) in options"
          :key="option.value"
          class="select-option"
          role="option"
          :id="`${listboxId}-option-${index}`"
          :data-value="option.value"
          :data-disabled="option.disabled ? 'true' : undefined"
          :data-selected="value === option.value ? 'true' : undefined"
          :data-active="activeIndex === index ? 'true' : undefined"
          :aria-selected="value === option.value || undefined"
          @mousedown.prevent="selectOption(index)"
        >
          {{ option.label }}
        </div>
      </div>
      <div v-if="errorMessage || description" class="select-helper">
        <span v-if="errorMessage" class="select-error">{{ errorMessage }}</span>
        <span v-else-if="description" class="select-description">{{ description }}</span>
      </div>
    </div>
  </div>
</template>
