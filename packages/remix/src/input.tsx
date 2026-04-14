import { ref } from '@remix-run/component'
import type { Handle, RemixNode } from '@remix-run/component'
import type { InputVariant, LabelPlacement, Radius, SemanticColor, Size } from '@umstack/core'
import '@umstack/core/input'
import '@umstack/core/css/input'

export interface InputSetup {
  type?: string
  variant?: InputVariant
  color?: SemanticColor
  size?: Size
  radius?: Radius
  labelPlacement?: LabelPlacement
  autoComplete?: string
  clearable?: boolean
}

export interface InputProps {
  name?: string
  value?: string
  placeholder?: string
  label?: string
  description?: string
  errorMessage?: string
  disabled?: boolean
  readOnly?: boolean
  required?: boolean
  minLength?: number
  maxLength?: number
  min?: number | string
  max?: number | string
  step?: number | string
  pattern?: string
  onValueChange?: (value: string) => void
  class?: string
}

export function Input(handle: Handle, setup: InputSetup = {}) {
  let {
    type = 'text',
    variant,
    color,
    size,
    radius,
    labelPlacement = 'inside',
    autoComplete = 'off',
    clearable = true,
  } = setup

  let currentOnValueChange: InputProps['onValueChange']

  return ({
    name,
    value,
    placeholder,
    label,
    description,
    errorMessage,
    disabled,
    readOnly,
    required,
    minLength,
    maxLength,
    min,
    max,
    step,
    pattern,
    onValueChange,
    class: className,
  }: InputProps) => {
    currentOnValueChange = onValueChange

    return (
      <um-input
        type={type}
        variant={variant}
        color={color}
        size={size}
        radius={radius}
        label-placement={labelPlacement}
        autocomplete={autoComplete}
        clearable={clearable ? undefined : 'false'}
        name={name}
        value={value}
        placeholder={placeholder}
        label={label}
        description={description}
        error-message={errorMessage}
        disabled={disabled ? '' : undefined}
        readonly={readOnly ? '' : undefined}
        required={required ? '' : undefined}
        minlength={minLength != null ? String(minLength) : undefined}
        maxlength={maxLength != null ? String(maxLength) : undefined}
        min={min != null ? String(min) : undefined}
        max={max != null ? String(max) : undefined}
        step={step != null ? String(step) : undefined}
        pattern={pattern}
        class={className}
        mix={[
          ref((node: HTMLElement, signal: AbortSignal) => {
            node.addEventListener(
              'um-value-change',
              (e) => {
                currentOnValueChange?.((e as CustomEvent).detail.value)
              },
              { signal },
            )
          }),
        ]}
      />
    )
  }
}
