<script setup lang="ts">
import '@umstack/core/css/image'
import type { Shadow, Radius } from '@umstack/core/types'
import { ref } from 'vue'

const props = withDefaults(defineProps<{
  src: string
  alt?: string
  fallback?: string
  shadow?: Shadow
  radius?: Radius
  width?: number | string
  height?: number | string
  loading?: 'eager' | 'lazy'
}>(), {
  alt: '',
})

const loaded = ref(false)
const error = ref(false)

function handleLoad() {
  loaded.value = true
}

function handleError() {
  error.value = true
}
</script>

<template>
  <div
    class="img-frame"
    :data-shadow="shadow"
    :data-radius="radius"
    :data-loading="!loaded && !error ? 'true' : undefined"
  >
    <img
      v-if="!error"
      class="img"
      :src="src"
      :alt="alt"
      :width="width"
      :height="height"
      :loading="loading"
      :data-radius="radius"
      :data-loaded="loaded ? 'true' : undefined"
      @load="handleLoad"
      @error="handleError"
    />
    <span v-if="error && fallback" class="img-fallback">{{ fallback }}</span>
  </div>
</template>
