<script setup lang="ts">
import '@umstack/core/css/breadcrumbs'

const props = withDefaults(defineProps<{
  href?: string
  isCurrent?: boolean
  disabled?: boolean
}>(), {})
</script>

<template>
  <li
    class="breadcrumb-item"
    v-bind="isCurrent ? { 'data-current': '', 'aria-current': 'page' } : {}"
  >
    <slot name="startContent" />
    <a v-if="href && !isCurrent" class="breadcrumb-link" :href="href">
      <slot />
    </a>
    <span v-else>
      <slot />
    </span>
    <slot name="endContent" />
    <span v-if="!isCurrent" class="breadcrumb-separator" aria-hidden="true">
      <slot name="separator">
        <svg
          viewBox="0 0 24 24"
          width="1em"
          height="1em"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
        >
          <polyline points="9 6 15 12 9 18" />
        </svg>
      </slot>
    </span>
  </li>
</template>
