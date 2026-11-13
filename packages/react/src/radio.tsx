import '@umstack/core/css/radio'
import { cls } from '@umstack/core'
import type { SemanticColor, Size, Orientation } from '@umstack/core'
import { createContext, useContext, type ReactNode, type Ref, type ChangeEvent } from 'react'

interface RadioGroupContextValue {
  name?: string
  value?: string
  defaultValue?: string
  color?: SemanticColor
  size?: Size
  disabled?: boolean
  required?: boolean
  onChange?: (e: ChangeEvent<HTMLInputElement>) => void
}

const RadioGroupContext = createContext<RadioGroupContextValue>({})

export interface RadioGroupProps {
  'aria-label'?: string
  'aria-labelledby'?: string
  'aria-describedby'?: string
  name?: string
  value?: string
  defaultValue?: string
  color?: SemanticColor
  size?: Size
  orientation?: Orientation
  disabled?: boolean
  required?: boolean
  className?: string
  ref?: Ref<HTMLDivElement>
  onChange?: (e: ChangeEvent<HTMLInputElement>) => void
  children?: ReactNode
}

export function RadioGroup({
  'aria-label': ariaLabel,
  'aria-labelledby': ariaLabelledby,
  'aria-describedby': ariaDescribedby,
  name,
  value,
  defaultValue,
  color,
  size,
  orientation,
  disabled,
  required,
  className,
  ref,
  onChange,
  children,
}: RadioGroupProps) {
  return (
    <RadioGroupContext.Provider
      value={{ name, value, defaultValue, color, size, disabled, required, onChange }}
    >
      <div
        aria-label={ariaLabel}
        aria-labelledby={ariaLabelledby}
        aria-describedby={ariaDescribedby}
        ref={ref}
        className={cls('radio-group', className)}
        role="radiogroup"
        data-orientation={orientation}
        data-disabled={disabled ? 'true' : undefined}
      >
        {children}
      </div>
    </RadioGroupContext.Provider>
  )
}

export interface RadioProps {
  'aria-label'?: string
  'aria-labelledby'?: string
  'aria-describedby'?: string
  value: string
  color?: SemanticColor
  size?: Size
  disabled?: boolean
  description?: string
  className?: string
  ref?: Ref<HTMLLabelElement>
  children?: ReactNode
}

export function Radio({
    'aria-label': ariaLabel,
    'aria-labelledby': ariaLabelledby,
    'aria-describedby': ariaDescribedby,
  value,
  color,
  size,
  disabled,
  description,
  className,
  ref,
  children,
}: RadioProps) {
  const group = useContext(RadioGroupContext)

  const resolvedColor = color ?? group.color
  const resolvedSize = size ?? group.size
  const resolvedDisabled = Boolean(group.disabled || disabled)
  const resolvedRequired = Boolean(group.required)
  const resolvedName = group.name
  const resolvedChecked =
    group.value !== undefined ? group.value === value : undefined
  const resolvedDefaultChecked =
    resolvedChecked === undefined && group.defaultValue !== undefined
      ? group.defaultValue === value
      : undefined

  return (
    <label
      ref={ref}
      className={cls('radio', className)}
      data-color={resolvedColor}
      data-size={resolvedSize}
    >
      <input
        aria-label={ariaLabel}
        aria-labelledby={ariaLabelledby}
        aria-describedby={ariaDescribedby}
        className="radio-input"
        type="radio"
        name={resolvedName}
        value={value}
        checked={resolvedChecked}
        defaultChecked={resolvedDefaultChecked}
        disabled={resolvedDisabled}
        required={resolvedRequired}
        onChange={group.onChange}
      />
      <span className="radio-label-wrapper">
        <span className="radio-label">{children}</span>
        {description && <span className="radio-description">{description}</span>}
      </span>
    </label>
  )
}
