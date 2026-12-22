<script setup lang="ts">
import '@umstack/core/css/navbar'

const props = withDefaults(defineProps<{
  isOpen?: boolean
}>(), {})

const emit = defineEmits<{
  change: [isOpen: boolean]
}>()

function handleClick() {
  emit('change', !props.isOpen)
}
</script>

<template>
  <button
    type="button"
    class="navbar-toggle"
    aria-label="Toggle navigation"
    :aria-expanded="isOpen ? 'true' : 'false'"
    @click="handleClick"
  >
    <slot>
      <span class="navbar-toggle-icon" aria-hidden="true">&#x2630;</span>
    </slot>
  </button>
</template>
