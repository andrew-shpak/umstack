<script setup lang="ts">
import '@umstack/core/css/alert'
import { xIcon } from '@umstack/core'
import type { AlertVariant, SemanticColor, Radius } from '@umstack/core/types'
import { ref } from 'vue'

const props = withDefaults(defineProps<{
  variant?: AlertVariant
  color?: SemanticColor
  radius?: Radius
  title?: string
  dismissible?: boolean
}>(), {
  variant: 'flat',
  color: 'default',
})

const emit = defineEmits<{
  dismiss: []
}>()

const dismissing = ref(false)
const dismissed = ref(false)

function handleDismiss() {
  dismissing.value = true
}

function handleAnimationEnd() {
  if (dismissing.value) {
    dismissed.value = true
    dismissing.value = false
    emit('dismiss')
  }
}
</script>

<template>
  <div
    v-if="!dismissed"
    class="alert"
    role="alert"
    :data-variant="variant"
    :data-color="color"
    :data-radius="radius"
    :data-dismissible="dismissible ? 'true' : undefined"
    :data-dismissing="dismissing ? 'true' : undefined"
    @animationend="handleAnimationEnd"
  >
    <span v-if="$slots.icon" class="alert-icon" aria-hidden="true"><slot name="icon" /></span>
    <div class="alert-body">
      <div v-if="title" class="alert-title">{{ title }}</div>
      <div class="alert-description"><slot /></div>
    </div>
    <button
      v-if="dismissible"
      type="button"
      class="alert-close"
      aria-label="Dismiss"
      @click="handleDismiss"
    >
      <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path :d="xIcon" /></svg>
    </button>
  </div>
</template>
