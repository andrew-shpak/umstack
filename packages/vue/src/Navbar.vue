<script setup lang="ts">
import '@umstack/core/css/navbar'
import type { NavbarMaxWidth } from '@umstack/core/types'

withDefaults(defineProps<{
  maxWidth?: NavbarMaxWidth
  bordered?: boolean
  blurred?: boolean
  position?: 'static' | 'sticky'
}>(), {})
</script>

<template>
  <header
    class="navbar"
    :data-position="position"
    :data-max-width="maxWidth"
    :data-bordered="bordered ? '' : undefined"
    :data-blurred="blurred ? '' : undefined"
  >
    <div class="navbar-container">
      <slot />
    </div>
  </header>
</template>
