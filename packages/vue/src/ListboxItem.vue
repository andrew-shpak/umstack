<script setup lang="ts">
import { clickOnActivationKey } from '@umstack/core'
import '@umstack/core/css/listbox'

const props = defineProps<{
  selected?: boolean
  active?: boolean
  disabled?: boolean
}>()

const emit = defineEmits<{
  click: [e: MouseEvent]
}>()
</script>

<template>
  <div
    class="listbox-item"
    role="option"
    :aria-selected="selected || undefined"
    :data-selected="selected ? 'true' : undefined"
    :data-active="active ? 'true' : undefined"
    :data-disabled="disabled ? 'true' : undefined"
    :tabindex="disabled ? -1 : 0"
    @click="emit('click', $event)"
    @keydown="disabled || clickOnActivationKey($event)"
  >
    <span v-if="$slots.startContent" class="listbox-item-start"><slot name="startContent" /></span>
    <span class="listbox-item-content">
      <slot />
      <span v-if="$slots.description" class="listbox-item-description"><slot name="description" /></span>
    </span>
    <span v-if="$slots.endContent" class="listbox-item-end"><slot name="endContent" /></span>
  </div>
</template>
