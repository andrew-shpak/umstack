import type { Handle, MixValue, RemixNode } from '@remix-run/component'
import type { ButtonVariant, Radius, SemanticColor, Size } from '@umstack/core'
import '@umstack/core/button'
import '@umstack/core/css/button'

export interface ButtonSetup {
  type?: 'button' | 'submit' | 'reset'
  variant?: ButtonVariant
  color?: SemanticColor
  size?: Size
  radius?: Radius
  fullWidth?: boolean
  iconOnly?: boolean
  spinnerPlacement?: 'start' | 'end'
  disableAnimation?: boolean
}

export interface ButtonProps {
  href?: string
  name?: string
  value?: string
  form?: string
  title?: string
  disabled?: boolean
  loading?: boolean
  startContent?: RemixNode
  endContent?: RemixNode
  class?: string
  children?: RemixNode
  mix?: MixValue<HTMLElement>
}

export function Button(handle: Handle, setup: ButtonSetup = {}) {
  let {
    type = 'button',
    variant = 'flat',
    color = 'default',
    size = 'md',
    radius,
    fullWidth,
    iconOnly,
    spinnerPlacement = 'start',
    disableAnimation,
  } = setup

  return ({
    href,
    name,
    value,
    form,
    title,
    disabled,
    loading,
    startContent,
    endContent,
    class: className,
    children,
    mix,
  }: ButtonProps) => (
    <um-button
      type={type}
      variant={variant}
      color={color}
      size={size}
      radius={radius}
      full-width={fullWidth ? '' : undefined}
      icon-only={iconOnly ? '' : undefined}
      spinner-placement={spinnerPlacement}
      disable-animation={disableAnimation ? '' : undefined}
      href={href}
      name={name}
      value={value}
      form={form}
      title={title}
      disabled={disabled || loading ? '' : undefined}
      loading={loading ? '' : undefined}
      class={className}
      mix={mix}
    >
      {startContent}
      {children}
      {endContent}
    </um-button>
  )
}

export interface ButtonGroupSetup {
  variant?: ButtonVariant
  color?: SemanticColor
  size?: Size
  fullWidth?: boolean
}

export interface ButtonGroupProps {
  class?: string
  children?: RemixNode
}

export function ButtonGroup(handle: Handle, setup: ButtonGroupSetup = {}) {
  let { variant, color, size, fullWidth } = setup

  return ({ class: className, children }: ButtonGroupProps) => (
    <um-button-group
      variant={variant}
      color={color}
      size={size}
      full-width={fullWidth ? '' : undefined}
      class={className}
    >
      {children}
    </um-button-group>
  )
}
