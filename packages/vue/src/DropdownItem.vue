<script setup lang="ts">
import '@umstack/core/css/dropdown'

const props = defineProps<{
  active?: boolean
  disabled?: boolean
  danger?: boolean
}>()

const emit = defineEmits<{
  click: [e: MouseEvent]
}>()
</script>

<template>
  <button type="button" :disabled="disabled"
    class="dropdown-item"
    role="menuitem"
    :tabindex="disabled ? -1 : 0"
    :data-active="active ? 'true' : undefined"
    :data-disabled="disabled ? 'true' : undefined"
    :data-danger="danger ? 'true' : undefined"
    @click="emit('click', $event)"
  >
    <slot />
  </button>
</template>
