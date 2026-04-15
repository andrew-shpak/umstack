<script setup lang="ts">
import '@umstack/core/css/avatar'

withDefaults(defineProps<{
  max?: number
}>(), {})
</script>

<template>
  <div class="avatar-group">
    <slot />
  </div>
</template>
