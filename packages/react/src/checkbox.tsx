import '@umstack/core/css/checkbox'
import { cls } from '@umstack/core'
import type { SemanticColor, Size, Radius } from '@umstack/core'
import { useRef, useEffect, type ReactNode, type Ref, type ChangeEvent } from 'react'

export interface CheckboxProps {
  'aria-label'?: string
  'aria-labelledby'?: string
  'aria-describedby'?: string
  color?: SemanticColor
  size?: Size
  radius?: Radius
  lineThrough?: boolean
  disableAnimation?: boolean
  name?: string
  value?: string
  checked?: boolean
  defaultChecked?: boolean
  indeterminate?: boolean
  disabled?: boolean
  readOnly?: boolean
  required?: boolean
  className?: string
  ref?: Ref<HTMLLabelElement>
  onChange?: (e: ChangeEvent<HTMLInputElement>) => void
  children?: ReactNode
}

export function Checkbox({
  'aria-label': ariaLabel,
  'aria-labelledby': ariaLabelledby,
  'aria-describedby': ariaDescribedby,
  color,
  size,
  radius,
  lineThrough,
  disableAnimation,
  name,
  value,
  checked,
  defaultChecked,
  indeterminate,
  disabled,
  readOnly,
  required,
  className,
  ref,
  onChange,
  children,
}: CheckboxProps) {
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.indeterminate = Boolean(indeterminate)
    }
  }, [indeterminate])

  return (
    <label
      ref={ref}
      className={cls('checkbox', className)}
      data-color={color}
      data-size={size}
      data-radius={radius}
      {...(lineThrough ? { 'data-line-through': '' } : {})}
      {...(disableAnimation ? { 'data-disable-animation': '' } : {})}
    >
      <span className="checkbox-icon-wrapper">
        <input
          aria-label={ariaLabel}
          aria-labelledby={ariaLabelledby}
          aria-describedby={ariaDescribedby}
          ref={inputRef}
          className="checkbox-input"
          type="checkbox"
          name={name}
          value={value}
          checked={checked}
          defaultChecked={defaultChecked}
          disabled={disabled}
          readOnly={readOnly}
          required={required}
          aria-checked={indeterminate ? 'mixed' : undefined}
          onChange={onChange}
        />
        <span className="checkbox-icon" aria-hidden="true">
          <svg
            viewBox="0 0 24 24"
            width="1em"
            height="1em"
            fill="none"
            stroke="currentColor"
            strokeWidth={3}
          >
            <polyline points="4 12 10 18 20 6" />
          </svg>
        </span>
      </span>
      {children && <span className="checkbox-label">{children}</span>}
    </label>
  )
}
