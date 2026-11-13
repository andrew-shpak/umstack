import { mergeAriaIds } from '@umstack/core'
import '@umstack/core/css/number-input'
import { cls } from '@umstack/core'
import type {
  InputVariant,
  SemanticColor,
  Size,
  Radius,
  LabelPlacement,
} from '@umstack/core'
import { useId, useRef, useCallback, type ReactNode, type Ref, type ChangeEvent } from 'react'

export interface NumberInputProps {
  'aria-label'?: string
  'aria-labelledby'?: string
  'aria-describedby'?: string
  variant?: InputVariant
  color?: SemanticColor
  size?: Size
  radius?: Radius
  labelPlacement?: LabelPlacement
  name?: string
  value?: string
  defaultValue?: string
  min?: number
  max?: number
  step?: number
  placeholder?: string
  label?: string
  description?: string
  errorMessage?: string
  disabled?: boolean
  readOnly?: boolean
  required?: boolean
  hideStepper?: boolean
  fullWidth?: boolean
  className?: string
  ref?: Ref<HTMLDivElement>
  startContent?: ReactNode
  endContent?: ReactNode
  onValueChange?: (value: string) => void
}

function getStepPrecision(step: number): number {
  const [, decimal = ''] = String(step).split('.')
  return decimal.length
}

export function NumberInput({
  'aria-label': ariaLabel,
  'aria-labelledby': ariaLabelledby,
  'aria-describedby': ariaDescribedby,
  variant = 'flat',
  color = 'default',
  size = 'md',
  radius,
  labelPlacement = 'outside',
  name,
  value,
  defaultValue,
  min,
  max,
  step = 1,
  placeholder,
  label,
  description,
  errorMessage,
  disabled = false,
  readOnly = false,
  required = false,
  hideStepper = false,
  fullWidth = true,
  className,
  ref,
  startContent,
  endContent,
  onValueChange,
}: NumberInputProps) {
  const fieldId = useId()
  const inputRef = useRef<HTMLInputElement>(null)

  const isInvalid = !!errorMessage

  const handleChange = useCallback(
    (e: ChangeEvent<HTMLInputElement>) => {
      onValueChange?.(e.target.value)
    },
    [onValueChange],
  )

  const handleStep = useCallback(
    (direction: 1 | -1) => {
      const input = inputRef.current
      if (!input || input.disabled || input.readOnly) return

      const currentValue = parseFloat(input.value) || min || 0
      const precision = getStepPrecision(step)
      let nextValue = Number((currentValue + direction * step).toFixed(precision))

      if (min !== undefined) nextValue = Math.max(nextValue, min)
      if (max !== undefined) nextValue = Math.min(nextValue, max)

      const nativeSetter = Object.getOwnPropertyDescriptor(
        HTMLInputElement.prototype,
        'value',
      )?.set
      nativeSetter?.call(input, String(nextValue))
      input.dispatchEvent(new Event('input', { bubbles: true }))
      input.focus()
      onValueChange?.(String(nextValue))
    },
    [step, min, max, onValueChange],
  )

  const wrapperDataAttrs: Record<string, string | undefined> = {
    'data-variant': variant,
    'data-color': color,
    'data-size': size,
    'data-label-placement': labelPlacement,
  }

  if (radius) wrapperDataAttrs['data-radius'] = radius
  if (disabled) wrapperDataAttrs['data-disabled'] = 'true'
  if (required) wrapperDataAttrs['data-required'] = 'true'
  if (isInvalid) wrapperDataAttrs['data-invalid'] = 'true'
  if (fullWidth) wrapperDataAttrs['data-full-width'] = 'true'

  const labelEl = label ? (
    <label htmlFor={fieldId} className="number-input-label">{label}</label>
  ) : null

  const outsideLabel = labelPlacement !== 'inside' ? labelEl : null
  const insideLabel = labelPlacement === 'inside' ? labelEl : null

  const stepperIcon = (direction: 'up' | 'down') => (
    <svg
      className="number-input-stepper-icon"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.25}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={direction === 'up' ? 'M6 14l6-6 6 6' : 'M6 10l6 6 6-6'} />
    </svg>
  )

  const helperText = (errorMessage || description) ? (
    <div className="input-helper" id={`${fieldId}-helper`}>
      {errorMessage ? (
        <p className="input-error">{errorMessage}</p>
      ) : description ? (
        <p className="input-description">{description}</p>
      ) : null}
    </div>
  ) : null

  return (
    <div
      ref={ref}
      className={cls('number-input-wrapper', className)}
      {...wrapperDataAttrs}
    >
      {outsideLabel}
      <div className="number-input-field-wrapper">
        {insideLabel}
        <div className="number-input-inner-wrapper">
          {startContent}
          <input
            id={fieldId}
            aria-label={ariaLabel}
            aria-labelledby={ariaLabelledby}
            aria-describedby={mergeAriaIds(ariaDescribedby, (errorMessage || description) ? `${fieldId}-helper` : undefined)}
            ref={inputRef}
            className="number-input"
            type="text"
            inputMode="decimal"
            name={name}
            value={value}
            defaultValue={defaultValue}
            placeholder={placeholder}
            disabled={disabled}
            readOnly={readOnly}
            required={required}
            autoComplete="off"
            aria-invalid={isInvalid || undefined}
            min={min}
            max={max}
            step={step}
            onChange={handleChange}
          />
          {endContent}
          {!hideStepper && !readOnly && (
            <div className="number-input-stepper-wrapper">
              <button
                type="button"
                className="number-input-stepper"
                aria-label="Increase value"
                disabled={disabled}
                onClick={() => handleStep(1)}
              >
                {stepperIcon('up')}
              </button>
              <button
                type="button"
                className="number-input-stepper"
                aria-label="Decrease value"
                disabled={disabled}
                onClick={() => handleStep(-1)}
              >
                {stepperIcon('down')}
              </button>
            </div>
          )}
        </div>
      </div>
      {helperText}
    </div>
  )
}
