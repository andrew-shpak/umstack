<script setup lang="ts">
import '@umstack/core/css/button'
import '@umstack/core/css/ripple'
import { cls, triggerRipple } from '@umstack/core'
import type { ButtonVariant, SemanticColor, Size, Radius } from '@umstack/core/types'
import { computed } from 'vue'

const props = withDefaults(defineProps<{
  variant?: ButtonVariant
  color?: SemanticColor
  size?: Size
  radius?: Radius
  disabled?: boolean
  loading?: boolean
  fullWidth?: boolean
  iconOnly?: boolean
  disableAnimation?: boolean
  disableRipple?: boolean
  spinnerPlacement?: 'start' | 'end'
  href?: string
  type?: 'button' | 'submit' | 'reset'
  name?: string
  value?: string
  form?: string
  title?: string
}>(), {
  variant: 'solid',
  color: 'default',
  size: 'md',
  type: 'button',
  spinnerPlacement: 'start',
})

const isDisabled = computed(() => props.disabled || props.loading)

function onPointerDown(e: PointerEvent) {
  if (e.button !== 0) return
  if (props.disableRipple || props.disableAnimation || isDisabled.value) return
  triggerRipple(e.currentTarget as HTMLElement, e)
}
</script>

<template>
  <a
    v-if="href && !isDisabled"
    :href="href"
    :class="cls('btn')"
    :data-variant="variant"
    :data-color="color"
    :data-size="size"
    :data-radius="radius"
    :data-full-width="fullWidth || undefined"
    :data-icon-only="iconOnly || undefined"
    :data-disable-animation="disableAnimation || undefined"
    :title="title"
    @pointerdown="onPointerDown"
  >
    <template v-if="loading && spinnerPlacement === 'start'">
      <slot name="spinner"><span class="btn-spinner" aria-hidden="true" /></slot>
    </template>
    <slot />
    <template v-if="loading && spinnerPlacement === 'end'">
      <slot name="spinner"><span class="btn-spinner" aria-hidden="true" /></slot>
    </template>
  </a>
  <button
    v-else
    :class="cls('btn')"
    :data-variant="variant"
    :data-color="color"
    :data-size="size"
    :data-radius="radius"
    :data-full-width="fullWidth || undefined"
    :data-icon-only="iconOnly || undefined"
    :data-disable-animation="disableAnimation || undefined"
    :disabled="isDisabled || undefined"
    :aria-busy="loading || undefined"
    :type="type"
    :name="name"
    :value="value"
    :form="form"
    :title="title"
    @pointerdown="onPointerDown"
  >
    <template v-if="loading && spinnerPlacement === 'start'">
      <slot name="spinner"><span class="btn-spinner" aria-hidden="true" /></slot>
    </template>
    <slot />
    <template v-if="loading && spinnerPlacement === 'end'">
      <slot name="spinner"><span class="btn-spinner" aria-hidden="true" /></slot>
    </template>
  </button>
</template>
