import '@umstack/core/css/toggle-button'
import { cls } from '@umstack/core'
import type { ToggleVariant, SemanticColor, Size, Orientation } from '@umstack/core'
import type { ReactNode, Ref, MouseEventHandler } from 'react'

export interface ToggleButtonProps {
  'aria-label'?: string
  'aria-labelledby'?: string
  'aria-describedby'?: string
  variant?: ToggleVariant
  color?: SemanticColor
  size?: Size
  isSelected?: boolean
  iconOnly?: boolean
  disabled?: boolean
  disableAnimation?: boolean
  className?: string
  ref?: Ref<HTMLButtonElement>
  onClick?: MouseEventHandler<HTMLButtonElement>
  children?: ReactNode
}

export function ToggleButton({
  'aria-label': ariaLabel,
  'aria-labelledby': ariaLabelledby,
  'aria-describedby': ariaDescribedby,
  variant = 'default',
  color = 'default',
  size = 'md',
  isSelected,
  iconOnly,
  disabled,
  disableAnimation,
  className,
  ref,
  onClick,
  children,
}: ToggleButtonProps) {
  return (
    <button
      aria-label={ariaLabel}
      aria-labelledby={ariaLabelledby}
      aria-describedby={ariaDescribedby}
      ref={ref}
      type="button"
      className={cls('toggle-btn', className)}
      aria-pressed={isSelected ? 'true' : 'false'}
      data-variant={variant}
      data-color={color}
      data-size={size}
      data-selected={isSelected ? 'true' : undefined}
      data-disabled={disabled ? 'true' : undefined}
      {...(iconOnly ? { 'data-icon-only': '' } : {})}
      {...(disableAnimation ? { 'data-disable-animation': '' } : {})}
      disabled={disabled}
      onClick={onClick}
    >
      {children}
    </button>
  )
}

export interface ToggleButtonGroupProps {
  orientation?: Orientation
  className?: string
  ref?: Ref<HTMLDivElement>
  children?: ReactNode
}

export function ToggleButtonGroup({
  orientation = 'horizontal',
  className,
  ref,
  children,
}: ToggleButtonGroupProps) {
  return (
    <div
      ref={ref}
      className={cls('toggle-btn-group', className)}
      role="group"
      data-orientation={orientation}
    >
      {children}
    </div>
  )
}
