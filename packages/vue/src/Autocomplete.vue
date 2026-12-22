<script setup lang="ts">
import '@umstack/core/css/autocomplete'
import { ref, computed, onMounted, useId } from 'vue'
import { mergeAriaIds, xIcon } from '@umstack/core'
import type { InputVariant, SemanticColor, Size, Radius, LabelPlacement, AutocompleteItem } from '@umstack/core'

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
  label?: string
  placeholder?: string
  description?: string
  errorMessage?: string
  defaultValue?: string
  items?: AutocompleteItem[]
  disabled?: boolean
  readOnly?: boolean
  required?: boolean
  clearable?: boolean
  emptyContent?: string
}>(), {
  labelPlacement: 'outside',
  items: () => [],
  emptyContent: 'No results found',
})

const inputValue = defineModel<string>('value', { default: '' })
const emit = defineEmits<{
  selectionChange: [value: string, label: string]
  inputChange: [value: string]
}>()

const autoId = useId()
const inputId = `autocomplete-input-${autoId}`
const helperId = `autocomplete-helper-${autoId}`
const listboxId = `autocomplete-listbox-${autoId}`
const anchorName = `--autocomplete-anchor-${autoId}`

const wrapperRef = ref<HTMLElement | null>(null)
const inputRef = ref<HTMLInputElement | null>(null)
const listboxRef = ref<HTMLElement | null>(null)
const isOpen = ref(false)
const activeIndex = ref(-1)
const selectedValue = ref('')

// Initialize from defaultValue
onMounted(() => {
  if (props.defaultValue && !inputValue.value) {
    inputValue.value = props.defaultValue
  }
})

const filteredItems = computed(() => {
  const query = inputValue.value.toLowerCase()
  return props.items.filter(
    (item) => !inputValue.value || item.label.toLowerCase().includes(query),
  )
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
  activeIndex.value = -1
  syncPopover(true)
}

function close() {
  if (!isOpen.value) return
  isOpen.value = false
  activeIndex.value = -1
  syncPopover(false)
}

function toggleFromButton() {
  if (props.disabled || props.readOnly) return
  const shouldOpen = !isOpen.value
  inputRef.value?.focus({ preventScroll: true })
  if (shouldOpen) open()
  else close()
}

function selectItem(index: number) {
  if (props.disabled || props.readOnly) return
  const item = filteredItems.value[index]
  if (!item || item.disabled) return
  inputValue.value = item.label
  selectedValue.value = item.value
  emit('selectionChange', item.value, item.label)
  emit('inputChange', item.label)
  inputRef.value?.focus({ preventScroll: true })
  close()
}

function clearInput() {
  inputValue.value = ''
  selectedValue.value = ''
  emit('inputChange', '')
  inputRef.value?.focus()
}

function handleFocus() {
  if (props.disabled || props.readOnly) return
  open()
}

function handleInput(e: Event) {
  const query = (e.target as HTMLInputElement).value
  inputValue.value = query
  selectedValue.value = ''
  activeIndex.value = -1
  if (!isOpen.value) isOpen.value = true
  syncPopover(true)
  emit('inputChange', query)
}

function handleFocusOut() {
  requestAnimationFrame(() => {
    if (wrapperRef.value && !wrapperRef.value.contains(document.activeElement)) {
      close()
    }
  })
}

function handleKeyDown(e: KeyboardEvent) {
  const items = filteredItems.value
  switch (e.key) {
    case 'ArrowDown':
      e.preventDefault()
      if (!isOpen.value) { open(); return }
      if (items.length === 0) return
      activeIndex.value = Math.min(activeIndex.value + 1, items.length - 1)
      break
    case 'ArrowUp':
      e.preventDefault()
      if (!isOpen.value || items.length === 0) return
      activeIndex.value = Math.max(activeIndex.value - 1, 0)
      break
    case 'Enter':
      if (activeIndex.value >= 0 && items[activeIndex.value]) {
        e.preventDefault()
        selectItem(activeIndex.value)
      }
      break
    case 'Escape':
      if (isOpen.value) { e.preventDefault(); close() }
      break
  }
}
</script>

<template>
  <div
    ref="wrapperRef"
    class="autocomplete-wrapper"
    :data-variant="variant"
    :data-color="color"
    :data-size="size"
    :data-radius="radius"
    :data-label-placement="labelPlacement"
    :data-disabled="disabled ? 'true' : undefined"
    :data-readonly="readOnly ? 'true' : undefined"
    :data-required="required ? 'true' : undefined"
    :data-invalid="isInvalid ? 'true' : undefined"
    :data-has-value="inputValue ? 'true' : undefined"
    @focusout="handleFocusOut"
  >
    <label v-if="label && !isInside" class="autocomplete-label" :for="inputId">{{ label }}</label>
    <div class="autocomplete-main-wrapper">
      <div
        class="autocomplete-input-wrapper"
        :style="{ anchorName }"
      >
        <label v-if="label && isInside" class="autocomplete-label" :for="inputId">{{ label }}</label>
        <div class="autocomplete-control-row">
          <div class="autocomplete-inner-wrapper">
            <slot name="startContent" />
            <input
              :id="inputId"
              ref="inputRef"
              class="autocomplete-input"
              type="text"
              :name="name"
              :value="inputValue"
              :placeholder="placeholder"
              :disabled="disabled"
              :readonly="readOnly"
              :required="required"
              :aria-label="ariaLabel"
              :aria-labelledby="ariaLabelledby"
              :aria-describedby="mergeAriaIds(ariaDescribedby, (errorMessage || description) ? helperId : undefined)"
              role="combobox"
              aria-autocomplete="list"
              :aria-expanded="isOpen"
              aria-haspopup="listbox"
              :aria-controls="listboxId"
              :aria-invalid="isInvalid || undefined"
              :aria-activedescendant="activeIndex >= 0 ? `${listboxId}-option-${activeIndex}` : undefined"
              autocomplete="off"
              @focus="handleFocus"
              @input="handleInput"
              @keydown="handleKeyDown"
            />
            <slot name="endContent" />
          </div>
          <span
            v-if="clearable && !disabled && !readOnly"
            class="autocomplete-clear"
            @mousedown.prevent.stop
            @click.stop="clearInput"
          >
            <button type="button" class="autocomplete-clear-btn" aria-label="Clear input" tabindex="-1">
              <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path :d="xIcon" />
              </svg>
            </button>
          </span>
          <button
            v-if="!readOnly"
            type="button"
            class="autocomplete-icon"
            aria-label="Toggle suggestions"
            aria-haspopup="listbox"
            :aria-expanded="isOpen"
            :aria-controls="listboxId"
            :disabled="disabled"
            @mousedown.prevent
            @click="toggleFromButton"
          >
            <svg viewBox="0 0 16 16" fill="currentColor" width="1em" height="1em" aria-hidden="true">
              <path d="M4.22 6.22a.75.75 0 0 1 1.06 0L8 8.94l2.72-2.72a.75.75 0 1 1 1.06 1.06l-3.25 3.25a.75.75 0 0 1-1.06 0L4.22 7.28a.75.75 0 0 1 0-1.06Z" />
            </svg>
          </button>
        </div>
      </div>
      <div
        ref="listboxRef"
        :id="listboxId"
        class="autocomplete-listbox"
        popover="manual"
        role="listbox"
        :style="{ positionAnchor: anchorName }"
      >
        <div v-if="filteredItems.length > 0" class="autocomplete-items">
          <div
            v-for="(item, index) in filteredItems"
            :key="item.value"
            class="autocomplete-item"
            role="option"
            :id="`${listboxId}-option-${index}`"
            :data-value="item.value"
            :data-disabled="item.disabled ? 'true' : undefined"
            :data-selected="selectedValue === item.value ? 'true' : undefined"
            :data-active="activeIndex === index ? 'true' : undefined"
            :aria-selected="selectedValue === item.value || undefined"
            @mousedown.prevent
            @click="selectItem(index)"
          >
            <span class="autocomplete-item-content">
              {{ item.label }}
              <span v-if="item.description" class="autocomplete-item-description">
                {{ item.description }}
              </span>
            </span>
          </div>
        </div>
        <div v-else class="autocomplete-empty">{{ emptyContent }}</div>
      </div>
      <div v-if="errorMessage || description" :id="helperId" class="autocomplete-helper">
        <span v-if="errorMessage" class="autocomplete-error">{{ errorMessage }}</span>
        <span v-else-if="description" class="autocomplete-description">{{ description }}</span>
      </div>
    </div>
  </div>
</template>
