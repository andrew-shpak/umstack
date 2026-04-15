<script setup lang="ts">
import '@umstack/core/css/tabs'

const props = withDefaults(defineProps<{
  tabId: string
  hidden?: boolean
}>(), {})
</script>

<template>
  <div
    class="tab-panel"
    role="tabpanel"
    :id="'panel-' + props.tabId"
    :aria-labelledby="'tab-' + props.tabId"
    :data-key="props.tabId"
    :data-hidden="props.hidden ? 'true' : undefined"
  >
    <slot />
  </div>
</template>
