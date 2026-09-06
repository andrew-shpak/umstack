<script setup lang="ts">
import '@umstack/core/css/form'
import type { ValidationBehavior } from '@umstack/core/types'

const props = withDefaults(defineProps<{
  validationBehavior?: ValidationBehavior
  inline?: boolean
}>(), {
  validationBehavior: 'native',
})

defineEmits<{
  submit: [event: SubmitEvent]
  reset: [event: Event]
  invalid: [event: Event]
}>()
</script>

<template>
  <form
    class="form"
    :data-inline="inline ? 'true' : undefined"
    :novalidate="validationBehavior !== 'native' || undefined"
    @submit="$emit('submit', $event)"
    @reset="$emit('reset', $event)"
    @invalid="$emit('invalid', $event)"
  >
    <slot />
  </form>
</template>
