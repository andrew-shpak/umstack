<script setup lang="ts">
import type { SidebarNavProps } from './layout-types.js'
import '@umstack/core/css/sidebar-nav'

defineProps<SidebarNavProps>()
</script>

<template>
  <nav class="sidebar-nav" :aria-label="label">
    <slot />
  </nav>
</template>
