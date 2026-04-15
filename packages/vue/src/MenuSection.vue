<script setup lang="ts">
import '@umstack/core/css/menu'

defineProps<{
  title?: string
}>()
</script>

<template>
  <div class="menu-section" role="group">
    <div v-if="title" class="menu-section-title">{{ title }}</div>
    <slot />
  </div>
</template>
