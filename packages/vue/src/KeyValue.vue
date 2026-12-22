<script setup lang="ts">
import type { KeyValueProps } from './layout-types.js'
import '@umstack/core/css/key-value'

defineProps<KeyValueProps>()
</script>

<template>
  <dl
    class="key-value"
    :data-orientation="orientation"
    :data-divided="divided ? '' : undefined"
  >
    <slot />
  </dl>
</template>
