import type { ButtonHTMLAttributes, ReactNode, Ref } from 'react'
import { cls } from '@umstack/core'
import type { FloatingActionOptions } from '@umstack/core'
import '@umstack/core/css/floating-action'

export interface FloatingActionProps
  extends FloatingActionOptions,
    Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'color' | 'disabled'> {
  icon?: ReactNode
  children?: ReactNode
  ref?: Ref<HTMLButtonElement>
}

export function FloatingAction({
  label,
  extended,
  placement,
  color,
  size,
  disabled,
  icon,
  children,
  className,
  type = 'button',
  ref,
  'aria-label': ariaLabel,
  ...rest
}: FloatingActionProps) {
  const iconContent = icon ?? (!extended ? children : undefined)

  return (
    <button
      ref={ref}
      {...rest}
      type={type}
      className={cls('floating-action', className)}
      disabled={disabled}
      aria-label={extended ? ariaLabel : (ariaLabel ?? label)}
      data-placement={placement}
      data-color={color}
      data-size={size}
      data-extended={extended ? '' : undefined}
    >
      {iconContent != null && (
        <span className="floating-action-icon" aria-hidden="true">
          {iconContent}
        </span>
      )}
      {extended && <span className="floating-action-label">{label}</span>}
    </button>
  )
}
