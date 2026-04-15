<script setup lang="ts">
import '@umstack/core/css/breadcrumbs'
import type { BreadcrumbUnderline, Size, Radius } from '@umstack/core/types'

const props = withDefaults(defineProps<{
  size?: Size
  radius?: Radius
  color?: string
  underline?: BreadcrumbUnderline
  disabled?: boolean
}>(), {})
</script>

<template>
  <nav aria-label="Breadcrumb">
    <ol
      class="breadcrumbs"
      :data-size="size"
      :data-radius="radius"
      :data-color="color"
      :data-underline="underline"
      :data-disabled="disabled ? 'true' : undefined"
    >
      <slot />
    </ol>
  </nav>
</template>
