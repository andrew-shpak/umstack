import '@umstack/core/css/input'
import { omit, onSettled, untrack } from 'solid-js'
import type { ParentProps } from 'solid-js'
import type { JSX } from '@solidjs/web'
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

declare module '@solidjs/web' {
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
  const rest = omit(props, ...INPUT_LOCAL_KEYS)
  let el!: HTMLElement

  onSettled(() => {
    const handleValueChange = (e: Event) => {
      const detail = (e as CustomEvent).detail
      props.onValueChange?.(detail.value)
    }

    const handleClear = () => {
      props.onClear?.()
    }

    el.addEventListener('um-value-change', handleValueChange)
    el.addEventListener('um-clear', handleClear)

    return () => {
      el.removeEventListener('um-value-change', handleValueChange)
      el.removeEventListener('um-clear', handleClear)
    }
  })

  return (
    <um-input
      ref={(node: HTMLElement) => {
        el = node
        untrack(() => props.ref?.(node))
      }}
      class={props.class}
      variant={props.variant}
      color={props.color}
      size={props.size}
      radius={props.radius}
      label-placement={props.labelPlacement}
      type={props.type}
      name={props.name}
      value={props.value}
      placeholder={props.placeholder}
      label={props.label}
      description={props.description}
      error-message={props.errorMessage}
      disabled={props.disabled || undefined}
      readonly={props.readonly || undefined}
      required={props.required || undefined}
      clearable={props.clearable === false ? 'false' : undefined}
      autocomplete={props.autocomplete}
      minlength={props.minlength}
      maxlength={props.maxlength}
      min={props.min}
      max={props.max}
      step={props.step}
      pattern={props.pattern}
      {...rest}
    />
  )
}
