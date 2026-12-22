<script setup lang="ts">
import '@umstack/core/css/tabs'

const props = withDefaults(defineProps<{
  tabId: string
  selected?: boolean
  disabled?: boolean
}>(), {})
</script>

<template>
  <button
    type="button"
    class="tab"
    role="tab"
    :id="'tab-' + props.tabId"
    :aria-selected="props.selected ? 'true' : 'false'"
    :aria-controls="'panel-' + props.tabId"
    :data-key="props.tabId"
    :data-selected="props.selected ? 'true' : undefined"
    :data-disabled="props.disabled ? 'true' : undefined"
    :disabled="props.disabled"
    :tabindex="props.selected ? 0 : -1"
  >
    <slot />
  </button>
</template>
