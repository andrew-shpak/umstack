import '@umstack/core/css/input'
import '@umstack/core/css/input'
import type { InputVariant, SemanticColor, Size, Radius, LabelPlacement, ValidationState } from '@umstack/core'
import { useEffect, useRef, type Ref, type ReactNode } from 'react'

export interface InputProps {
  'aria-label'?: string
  'aria-labelledby'?: string
  'aria-describedby'?: string
  variant?: InputVariant
  color?: SemanticColor
  size?: Size
  radius?: Radius
  labelPlacement?: LabelPlacement
  validationState?: ValidationState
  type?: string
  name?: string
  value?: string
  placeholder?: string
  label?: string
  description?: string
  errorMessage?: string
  disabled?: boolean
  readOnly?: boolean
  required?: boolean
  noClear?: boolean
  autocomplete?: string
  minLength?: number
  maxLength?: number
  min?: number | string
  max?: number | string
  step?: number | string
  pattern?: string
  className?: string
  children?: ReactNode
  ref?: Ref<HTMLElement>
  onValueChange?: (value: string) => void
  onClear?: () => void
}

export function Input({
  'aria-label': ariaLabel,
  'aria-labelledby': ariaLabelledby,
  'aria-describedby': ariaDescribedby,
  variant,
  color,
  size,
  radius,
  labelPlacement,
  validationState,
  type,
  name,
  value,
  placeholder,
  label,
  description,
  errorMessage,
  disabled,
  readOnly,
  required,
  noClear,
  autocomplete,
  minLength,
  maxLength,
  min,
  max,
  step,
  pattern,
  className,
  children,
  ref,
  onValueChange,
  onClear,
}: InputProps) {
  const internalRef = useRef<HTMLElement>(null)

  // Merge refs: keep internal ref in sync
  const setRef = (el: HTMLElement | null) => {
    (internalRef as React.MutableRefObject<HTMLElement | null>).current = el
    if (typeof ref === 'function') {
      ref(el)
    } else if (ref && typeof ref === 'object') {
      (ref as React.MutableRefObject<HTMLElement | null>).current = el
    }
  }

  useEffect(() => {
    const el = internalRef.current
    if (!el) return

    const handleValueChange = (e: Event) => {
      const detail = (e as CustomEvent).detail
      onValueChange?.(detail.value)
    }

    const handleClear = () => {
      onClear?.()
    }

    if (onValueChange) {
      el.addEventListener('um-value-change', handleValueChange)
    }
    if (onClear) {
      el.addEventListener('um-clear', handleClear)
    }

    return () => {
      if (onValueChange) {
        el.removeEventListener('um-value-change', handleValueChange)
      }
      if (onClear) {
        el.removeEventListener('um-clear', handleClear)
      }
    }
  }, [onValueChange, onClear])

  return (
    <um-input
      aria-label={ariaLabel}
      aria-labelledby={ariaLabelledby}
      aria-describedby={ariaDescribedby}
      ref={setRef}
      variant={variant}
      color={color}
      size={size}
      radius={radius}
      label-placement={labelPlacement}
      validation-state={validationState}
      type={type}
      name={name}
      value={value}
      placeholder={placeholder}
      label={label}
      description={description}
      error-message={errorMessage}
      disabled={disabled || undefined}
      readonly={readOnly || undefined}
      required={required || undefined}
      clearable={noClear ? 'false' : undefined}
      autocomplete={autocomplete}
      minlength={minLength != null ? String(minLength) : undefined}
      maxlength={maxLength != null ? String(maxLength) : undefined}
      min={min != null ? String(min) : undefined}
      max={max != null ? String(max) : undefined}
      step={step != null ? String(step) : undefined}
      pattern={pattern}
      className={className}
    >
      {children}
    </um-input>
  )
}
