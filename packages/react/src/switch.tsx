import '@umstack/core/css/switch'
import { cls } from '@umstack/core'
import type { SemanticColor, Size } from '@umstack/core'
import type { ReactNode, Ref, ChangeEvent } from 'react'

export interface SwitchProps {
  color?: SemanticColor
  size?: Size
  disableAnimation?: boolean
  id?: string
  name?: string
  value?: string
  checked?: boolean
  defaultChecked?: boolean
  disabled?: boolean
  readOnly?: boolean
  required?: boolean
  startContent?: ReactNode
  endContent?: ReactNode
  thumbIcon?: ReactNode
  'aria-label'?: string
  'aria-labelledby'?: string
  className?: string
  ref?: Ref<HTMLLabelElement>
  onChange?: (e: ChangeEvent<HTMLInputElement>) => void
  children?: ReactNode
}

export function Switch({
  color = 'primary',
  size = 'md',
  disableAnimation,
  id,
  name,
  value,
  checked,
  defaultChecked,
  disabled,
  readOnly,
  required,
  startContent,
  endContent,
  thumbIcon,
  'aria-label': ariaLabel,
  'aria-labelledby': ariaLabelledby,
  className,
  ref,
  onChange,
  children,
}: SwitchProps) {
  const inputName = readOnly ? undefined : name
  const inputValue = value ?? 'on'

  return (
    <label
      ref={ref}
      className={cls('switch', className)}
      data-color={color}
      data-size={size}
      data-disabled={disabled ? 'true' : undefined}
      data-readonly={readOnly ? 'true' : undefined}
      {...(disableAnimation ? { 'data-disable-animation': '' } : {})}
    >
      {readOnly && (checked ?? defaultChecked) && (
        <input type="hidden" name={name} value={inputValue} />
      )}
      <input
        className="switch-input"
        type="checkbox"
        role="switch"
        id={id}
        name={inputName}
        value={inputValue}
        checked={checked}
        defaultChecked={defaultChecked}
        disabled={disabled || readOnly}
        aria-readonly={readOnly ? 'true' : undefined}
        aria-label={ariaLabel}
        aria-labelledby={ariaLabelledby}
        required={required}
        onChange={onChange}
      />
      <span className="switch-wrapper" aria-hidden="true">
        {startContent && <span className="switch-start-content">{startContent}</span>}
        <span className="switch-thumb">
          {thumbIcon && <span className="switch-thumb-icon">{thumbIcon}</span>}
        </span>
        {endContent && <span className="switch-end-content">{endContent}</span>}
      </span>
      {children && <span className="switch-label">{children}</span>}
    </label>
  )
}
