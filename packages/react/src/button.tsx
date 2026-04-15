import '@umstack/core/css/button'
import '@umstack/core/css/button'
import type { ButtonVariant, SemanticColor, Size, Radius } from '@umstack/core'
import type { ReactNode, MouseEventHandler, Ref } from 'react'

export interface ButtonProps {
  variant?: ButtonVariant
  color?: SemanticColor
  size?: Size
  radius?: Radius
  disabled?: boolean
  loading?: boolean
  fullWidth?: boolean
  iconOnly?: boolean
  href?: string
  disableAnimation?: boolean
  spinnerPlacement?: 'start' | 'end'
  type?: 'button' | 'submit' | 'reset'
  name?: string
  value?: string
  form?: string
  title?: string
  className?: string
  children?: ReactNode
  ref?: Ref<HTMLElement>
  onClick?: MouseEventHandler<HTMLElement>
}

export function Button({
  variant,
  color,
  size,
  radius,
  disabled,
  loading,
  fullWidth,
  iconOnly,
  href,
  disableAnimation,
  spinnerPlacement,
  type,
  name,
  value,
  form,
  title,
  className,
  children,
  ref,
  onClick,
}: ButtonProps) {
  return (
    <um-button
      ref={ref}
      variant={variant}
      color={color}
      size={size}
      radius={radius}
      disabled={disabled || undefined}
      loading={loading || undefined}
      full-width={fullWidth || undefined}
      icon-only={iconOnly || undefined}
      disable-animation={disableAnimation || undefined}
      spinner-placement={spinnerPlacement}
      href={href}
      type={type}
      name={name}
      value={value}
      form={form}
      title={title}
      className={className}
      onClick={onClick}
    >
      {children}
    </um-button>
  )
}

export interface ButtonGroupProps {
  variant?: ButtonVariant
  color?: SemanticColor
  size?: Size
  fullWidth?: boolean
  className?: string
  children?: ReactNode
  ref?: Ref<HTMLElement>
}

export function ButtonGroup({
  variant,
  color,
  size,
  fullWidth,
  className,
  children,
  ref,
}: ButtonGroupProps) {
  return (
    <um-button-group
      ref={ref}
      variant={variant}
      color={color}
      size={size}
      full-width={fullWidth || undefined}
      className={className}
    >
      {children}
    </um-button-group>
  )
}
