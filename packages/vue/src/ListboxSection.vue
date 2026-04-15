<script setup lang="ts">
import '@umstack/core/css/listbox'

defineProps<{
  title?: string
}>()
</script>

<template>
  <div class="listbox-section" role="group">
    <div v-if="title" class="listbox-section-title">{{ title }}</div>
    <slot />
  </div>
</template>
