<script setup lang="ts">
import '@umstack/core/css/navbar'

withDefaults(defineProps<{
  justify?: 'start' | 'center' | 'end'
}>(), {})
</script>

<template>
  <div class="navbar-content" :data-justify="justify">
    <slot />
  </div>
</template>
