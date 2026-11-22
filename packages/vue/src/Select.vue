<script setup lang="ts">
import '@umstack/core/css/select'
import { ref, computed, watchEffect, onMounted, onUnmounted, useId } from 'vue'
import { mergeAriaIds, NativeSelectController } from '@umstack/core'
import type { InputVariant, SemanticColor, Size, Radius, LabelPlacement, SelectOption } from '@umstack/core'

const props = withDefaults(defineProps<{
  variant?: InputVariant
  color?: SemanticColor
  size?: Size
  radius?: Radius
  labelPlacement?: LabelPlacement
  name?: string
  label?: string
  placeholder?: string
  description?: string
  errorMessage?: string
  ariaLabel?: string
  ariaLabelledby?: string
  ariaDescribedby?: string
  defaultValue?: string
  options?: SelectOption[]
  disabled?: boolean
  required?: boolean
  clearable?: boolean
}>(), {
  labelPlacement: 'outside',
  options: () => [],
})

const value = defineModel<string>('value')
const emit = defineEmits<{
  selectionChange: [value: string, label: string]
}>()


const id = useId()
const helperId = `${id}-helper`
const field = ref<HTMLSelectElement | null>(null)
const revision = ref(0)
const controller = new NativeSelectController({
  defaultValue: props.defaultValue,
  getValue: () => value.value,
  getOptions: () => props.options,
  isDisabled: () => Boolean(props.disabled),
  onValueRequest: next => { value.value = next },
  onSelectionChange: (next, label) => emit('selectionChange', next, label),
  onUpdate: () => { revision.value++ },
})
const resolvedValue = computed(() => { revision.value; return controller.value })
watchEffect(() => { resolvedValue.value; props.options; controller.sync() }, { flush: 'post' })
let dispose = () => {}
onMounted(() => {
  if (value.value === undefined && props.defaultValue !== undefined) value.value = props.defaultValue
  dispose = controller.connect(field.value!)
})
onUnmounted(() => dispose())
</script>

<template>
  <div class="select-wrapper" :data-variant="variant" :data-color="color" :data-size="size" :data-radius="radius"
    :data-label-placement="labelPlacement" :data-disabled="disabled ? 'true' : undefined"
    :data-required="required ? 'true' : undefined" :data-invalid="errorMessage ? 'true' : undefined"
    :data-has-value="resolvedValue ? 'true' : undefined">
    <label v-if="label && labelPlacement !== 'inside'" :for="id" class="select-label">{{ label }}</label>
    <div class="select-main-wrapper"><div class="select-field-wrapper">
      <label v-if="label && labelPlacement === 'inside'" :for="id" class="select-label">{{ label }}</label>
      <div class="select-control-row">
        <select ref="field" :id="id" class="select-native" :name="name" :value="resolvedValue" :disabled="disabled" :required="required"
          :aria-label="ariaLabel ?? (label ? undefined : placeholder)" :aria-labelledby="ariaLabelledby"
          :aria-invalid="errorMessage ? true : undefined"
          :aria-describedby="mergeAriaIds(errorMessage || description ? helperId : undefined, ariaDescribedby)">
          <option value="">{{ placeholder ?? '' }}</option>
          <option v-if="resolvedValue && !options.some(option => option.value === resolvedValue)" :value="resolvedValue" hidden />
          <option v-for="option in options.filter(option => option.value !== '')" :key="option.value" :value="option.value" :disabled="option.disabled">{{ option.label }}</option>
        </select>
        <button v-if="clearable && !disabled" type="button" class="select-clear-btn" aria-label="Clear selection" @click="controller.clear()">×</button>
      </div>
    </div>
    <div v-if="errorMessage || description" class="select-helper" :id="helperId">
      <span :class="errorMessage ? 'select-error' : 'select-description'">{{ errorMessage || description }}</span>
    </div></div>
  </div>
</template>
