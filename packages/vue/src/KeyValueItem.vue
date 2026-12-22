<script setup lang="ts">
import type { KeyValueItemProps } from './layout-types.js'
import '@umstack/core/css/key-value'

defineProps<KeyValueItemProps>()
</script>

<template>
  <div class="key-value-item">
    <dt class="key-value-label">{{ label }}</dt>
    <dd class="key-value-value"><slot /></dd>
  </div>
</template>
