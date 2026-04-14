import { on } from '@remix-run/component'
import type { Handle, MixValue, RemixNode } from '@remix-run/component'
import type { ButtonVariant, Radius, SemanticColor, Size } from '../types'
import './button.css'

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
  mix?: MixValue<HTMLButtonElement | HTMLAnchorElement>
}

function cls(...parts: (string | undefined | null | false)[]) {
  return parts.filter(Boolean).join(' ')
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
  }: ButtonProps) => {
    let isDisabled = Boolean(disabled || loading)
    let classes = cls('btn', className)
    let dataAttrs = {
      'data-variant': variant,
      'data-color': color,
      'data-size': size,
      'data-radius': radius,
      ...(fullWidth && { 'data-full-width': '' }),
      ...(iconOnly && { 'data-icon-only': '' }),
      'data-disabled': isDisabled ? 'true' : undefined,
      'data-loading': loading ? 'true' : undefined,
      ...(disableAnimation && { 'data-disable-animation': '' }),
    }

    if (href) {
      return (
        <a
          href={isDisabled ? undefined : href}
          class={classes}
          {...dataAttrs}
          title={title}
          aria-disabled={isDisabled || undefined}
          aria-busy={loading || undefined}
          tabIndex={isDisabled ? -1 : undefined}
          mix={mix}
        >
          {loading && spinnerPlacement === 'start' && <span class="btn-spinner" />}
          {startContent}
          {children}
          {endContent}
          {loading && spinnerPlacement === 'end' && <span class="btn-spinner" />}
        </a>
      )
    }

    return (
      <button
        type={type}
        name={name}
        value={value}
        form={form}
        class={classes}
        {...dataAttrs}
        title={title}
        aria-busy={loading || undefined}
        disabled={isDisabled}
        mix={mix}
      >
        {loading && spinnerPlacement === 'start' && <span class="btn-spinner" />}
        {startContent}
        {children}
        {endContent}
        {loading && spinnerPlacement === 'end' && <span class="btn-spinner" />}
      </button>
    )
  }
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
    <div
      class={cls('btn-group', className)}
      role="group"
      data-variant={variant}
      data-color={color}
      data-size={size}
      {...(fullWidth && { 'data-full-width': '' })}
    >
      {children}
    </div>
  )
}
