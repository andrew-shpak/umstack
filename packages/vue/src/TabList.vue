<script setup lang="ts">
import '@umstack/core/css/tabs'

withDefaults(defineProps<{
  ariaLabel?: string
}>(), {})
</script>

<template>
  <div class="tabs-list" role="tablist" :aria-label="ariaLabel">
    <slot />
  </div>
</template>
