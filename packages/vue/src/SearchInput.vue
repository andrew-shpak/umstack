<script setup lang="ts">
import {
  computed,
  ref,
  useId,
  onMounted,
  onBeforeUnmount,
  watchEffect,
} from 'vue'
import { cls, SearchInputController } from '@umstack/core'
import type { SearchInputConfiguration } from '@umstack/core'
import '@umstack/core/css/input'
import '@umstack/core/css/search-input'
defineOptions({ inheritAttrs: false })
type Props = SearchInputConfiguration & { class?: string }
const p = withDefaults(defineProps<Props>(), { clearable: true })
const slots = defineSlots<{}>()
const id = useId()
const input = ref<HTMLInputElement>()
const value = ref(p.value ?? p.defaultValue ?? '')
let controller: SearchInputController | undefined
onMounted(() => {
  const c = new SearchInputController(
    input.value!,
    () => p,
    () => {
      value.value = c.value
    },
  )
  controller = c
  value.value = c.value
})
watchEffect(() => {
  p.value
  p.defaultValue
  p.disabled
  p.readOnly
  p.debounceMs
  p.form
  controller?.sync()
  value.value = controller?.value ?? p.value ?? p.defaultValue ?? ''
})
onBeforeUnmount(() => controller?.dispose())

function clear() {
  controller?.clear()
}
</script>
<template>
  <div
    :class="cls('input-wrapper search-input-wrapper', p.class)"
    :data-variant="p.variant ?? 'bordered'"
    :data-color="p.color ?? 'default'"
    :data-size="p.size ?? 'md'"
    :data-radius="p.radius"
    :data-label-placement="p.labelPlacement ?? 'outside'"
    :data-disabled="p.disabled ? 'true' : undefined"
    :data-required="p.required ? 'true' : undefined"
    :data-invalid="p.errorMessage ? 'true' : undefined"
    :data-filled="value ? 'true' : undefined"
    :data-disable-animation="p.disableAnimation ? 'true' : undefined"
  >
    <template v-if="p.label && p.labelPlacement !== 'inside'"
      ><label class="input-label" :for="p.id ?? id">{{
        p.label
      }}</label></template
    >
    <div class="input-field-wrapper">
      <template v-if="p.label && p.labelPlacement === 'inside'"
        ><label class="input-label" :for="p.id ?? id">{{
          p.label
        }}</label></template
      >
      <div class="input-inner-wrapper">
        <svg
          class="search-input-icon"
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="1.5"
        >
          <circle cx="10.5" cy="10.5" r="7.5" />
          <path d="m16 16 5 5" /></svg
        ><input
          ref="input"
          class="input search-input"
          type="search"
          :id="p.id ?? id"
          :name="p.name"
          :form="p.form"
          :placeholder="p.placeholder ?? 'Search…'"
          :autocomplete="p.autoComplete ?? 'off'"
          :aria-label="
            p.ariaLabel ?? (p.label || p.ariaLabelledby ? undefined : 'Search')
          "
          :aria-labelledby="p.ariaLabelledby"
          :aria-describedby="
            p.description || p.errorMessage
              ? (p.id ?? id) + '-helper'
              : undefined
          "
          :aria-invalid="p.errorMessage ? true : undefined"
          :disabled="p.disabled"
          :readonly="p.readOnly"
          :required="p.required"
          :minlength="p.minLength"
          :maxlength="p.maxLength"
        /><template v-if="p.clearable !== false && !p.disabled && !p.readOnly"
          ><button
            type="button"
            class="search-input-clear"
            :aria-label="
              p.clearLabel ?? 'Clear ' + (p.label ?? p.ariaLabel ?? 'search')
            "
            :disabled="!value"
            :tabindex="value ? 0 : -1"
            @click="clear"
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
            >
              <path d="M6 6l12 12M6 18 18 6" />
            </svg></button
        ></template>
      </div>
    </div>
    <template v-if="p.description || p.errorMessage"
      ><div class="input-helper" :id="(p.id ?? id) + '-helper'">
        <span :class="p.errorMessage ? 'input-error' : 'input-description'">{{
          p.errorMessage || p.description
        }}</span>
      </div></template
    >
  </div>
</template>
