<script setup lang="ts">
import '@umstack/core/css/button'
import { cls } from '@umstack/core'
import type { ButtonVariant, SemanticColor, Size, Radius } from '@umstack/core/types'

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

import { computed } from 'vue'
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
  >
    <span v-if="loading && spinnerPlacement === 'start'" class="btn-spinner" aria-hidden="true" />
    <slot />
    <span v-if="loading && spinnerPlacement === 'end'" class="btn-spinner" aria-hidden="true" />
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
    :type="type"
    :name="name"
    :value="value"
    :form="form"
    :title="title"
  >
    <span v-if="loading && spinnerPlacement === 'start'" class="btn-spinner" aria-hidden="true" />
    <slot />
    <span v-if="loading && spinnerPlacement === 'end'" class="btn-spinner" aria-hidden="true" />
  </button>
</template>
