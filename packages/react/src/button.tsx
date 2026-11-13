import '@umstack/core/css/button'
import '@umstack/core/css/button'
import type { ButtonVariant, SemanticColor, Size, Radius } from '@umstack/core'
import type { ReactNode, MouseEventHandler, Ref } from 'react'

export interface ButtonProps {
  'aria-label'?: string
  'aria-labelledby'?: string
  'aria-describedby'?: string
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
  disableRipple?: boolean
  spinner?: ReactNode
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
  'aria-label': ariaLabel,
  'aria-labelledby': ariaLabelledby,
  'aria-describedby': ariaDescribedby,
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
  disableRipple,
  spinner,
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
      aria-label={ariaLabel}
      aria-labelledby={ariaLabelledby}
      aria-describedby={ariaDescribedby}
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
      disable-ripple={disableRipple || undefined}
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
      {spinner != null && <span slot="spinner">{spinner}</span>}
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
