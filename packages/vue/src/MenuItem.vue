<script setup lang="ts">
import { clickOnActivationKey } from '@umstack/core'
import '@umstack/core/css/menu'

const props = defineProps<{
  active?: boolean
  selected?: boolean
  disabled?: boolean
  danger?: boolean
  shortcut?: string
}>()

const emit = defineEmits<{
  click: [e: MouseEvent]
}>()
</script>

<template>
  <div
    class="menu-item"
    role="menuitem"
    :tabindex="disabled ? -1 : 0"
    :data-active="active ? 'true' : undefined"
    :data-selected="selected ? 'true' : undefined"
    :data-disabled="disabled ? 'true' : undefined"
    :data-danger="danger ? 'true' : undefined"
    @click="emit('click', $event)"
    @keydown="disabled || clickOnActivationKey($event)"
  >
    <span v-if="$slots.icon" class="menu-item-icon"><slot name="icon" /></span>
    <span class="menu-item-content">
      <slot />
      <span v-if="$slots.description" class="menu-item-description"><slot name="description" /></span>
    </span>
    <span v-if="shortcut" class="menu-item-shortcut">{{ shortcut }}</span>
  </div>
</template>
