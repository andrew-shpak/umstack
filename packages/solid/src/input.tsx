import '@umstack/core/css/input'
import { splitProps, onMount, onCleanup } from 'solid-js'
import type { JSX, ParentProps } from 'solid-js'
import type { InputVariant, SemanticColor, Size, Radius, LabelPlacement } from '@umstack/core'

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface InputProps {
  'aria-label'?: string
  'aria-labelledby'?: string
  'aria-describedby'?: string
  variant?: InputVariant
  color?: SemanticColor
  size?: Size
  radius?: Radius
  labelPlacement?: LabelPlacement
  type?: string
  name?: string
  value?: string
  placeholder?: string
  label?: string
  description?: string
  errorMessage?: string
  disabled?: boolean
  readonly?: boolean
  required?: boolean
  clearable?: boolean
  autocomplete?: string
  minlength?: number
  maxlength?: number
  min?: string
  max?: string
  step?: string
  pattern?: string
  class?: string
  ref?: (el: HTMLElement) => void
  onValueChange?: (value: string) => void
  onClear?: () => void
}

// ---------------------------------------------------------------------------
// JSX namespace augmentation
// ---------------------------------------------------------------------------

declare module 'solid-js' {
  namespace JSX {
    interface IntrinsicElements {
      'um-input': JSX.HTMLAttributes<HTMLElement> & {
        variant?: string
        color?: string
        size?: string
        radius?: string
        'label-placement'?: string
        type?: string
        name?: string
        value?: string
        placeholder?: string
        label?: string
        description?: string
        'error-message'?: string
        disabled?: boolean | string
        readonly?: boolean | string
        required?: boolean | string
        clearable?: boolean | string
        autocomplete?: string
        minlength?: number | string
        maxlength?: number | string
        min?: string
        max?: string
        step?: string
        pattern?: string
      }
    }
  }
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

const INPUT_LOCAL_KEYS = [
  'class', 'ref', 'variant', 'color', 'size', 'radius',
  'labelPlacement', 'type', 'name', 'value', 'placeholder',
  'label', 'description', 'errorMessage', 'disabled', 'readonly',
  'required', 'clearable', 'autocomplete', 'minlength', 'maxlength',
  'min', 'max', 'step', 'pattern', 'onValueChange', 'onClear',
] as const

export function Input(props: InputProps) {
  const [local, rest] = splitProps(props, [...INPUT_LOCAL_KEYS])
  let el!: HTMLElement

  onMount(() => {
    const handleValueChange = (e: Event) => {
      const detail = (e as CustomEvent).detail
      local.onValueChange?.(detail.value)
    }

    const handleClear = () => {
      local.onClear?.()
    }

    el.addEventListener('um-value-change', handleValueChange)
    el.addEventListener('um-clear', handleClear)

    onCleanup(() => {
      el.removeEventListener('um-value-change', handleValueChange)
      el.removeEventListener('um-clear', handleClear)
    })
  })

  return (
    <um-input
      ref={(node: HTMLElement) => {
        el = node
        local.ref?.(node)
      }}
      class={local.class}
      variant={local.variant}
      color={local.color}
      size={local.size}
      radius={local.radius}
      label-placement={local.labelPlacement}
      type={local.type}
      name={local.name}
      value={local.value}
      placeholder={local.placeholder}
      label={local.label}
      description={local.description}
      error-message={local.errorMessage}
      disabled={local.disabled || undefined}
      readonly={local.readonly || undefined}
      required={local.required || undefined}
      clearable={local.clearable === false ? 'false' : undefined}
      autocomplete={local.autocomplete}
      minlength={local.minlength}
      maxlength={local.maxlength}
      min={local.min}
      max={local.max}
      step={local.step}
      pattern={local.pattern}
      {...rest}
    />
  )
}
