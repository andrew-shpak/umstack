<script setup lang="ts">
import '@umstack/core/css/navbar'

withDefaults(defineProps<{
  active?: boolean
}>(), {})
</script>

<template>
  <div class="navbar-item" :data-active="active ? 'true' : undefined">
    <slot />
  </div>
</template>
