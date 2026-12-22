<script setup lang="ts">
import { ref } from 'vue'
import type { SidebarNavGroupProps } from './layout-types.js'
import '@umstack/core/css/sidebar-nav'

const props = defineProps<SidebarNavGroupProps>()
const open = ref(Boolean(props.defaultOpen))

function onToggle(event: Event) {
  open.value = (event.target as HTMLDetailsElement).open
}
</script>

<template>
  <details class="sidebar-nav-group" :open="open || undefined" @toggle="onToggle">
    <summary class="sidebar-nav-title">{{ title }}</summary>
    <div class="sidebar-nav-items"><slot /></div>
  </details>
</template>
