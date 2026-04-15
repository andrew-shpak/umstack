import type { Handle, MixValue, RemixNode } from '@remix-run/component'
import { cls } from '@umstack/core'
import type { ButtonVariant, Radius, SemanticColor, Size } from '@umstack/core'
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
    variant,
    color,
    size,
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
    let isDisabled = disabled || loading

    let spinner = loading ? (
      <span class="btn-spinner" aria-hidden="true" />
    ) : null

    let content = (
      <>
        {spinnerPlacement === 'start' && spinner}
        {startContent}
        {children}
        {endContent}
        {spinnerPlacement === 'end' && spinner}
      </>
    )

    let dataAttrs = {
      'data-variant': variant,
      'data-color': color,
      'data-size': size,
      'data-radius': radius,
      ...(fullWidth ? { 'data-full-width': '' } : {}),
      ...(iconOnly ? { 'data-icon-only': '' } : {}),
      ...(disableAnimation ? { 'data-disable-animation': '' } : {}),
      ...(loading ? { 'data-loading': '' } : {}),
    }

    if (href && !isDisabled) {
      return (
        <a
          href={href}
          class={cls('btn', className)}
          title={title}
          role="button"
          {...dataAttrs}
          mix={mix}
        >
          {content}
        </a>
      )
    }

    return (
      <button
        type={type}
        class={cls('btn', className)}
        name={name}
        value={value}
        form={form}
        title={title}
        disabled={isDisabled || undefined}
        {...dataAttrs}
        mix={mix}
      >
        {content}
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
      data-variant={variant}
      data-color={color}
      data-size={size}
      {...(fullWidth ? { 'data-full-width': '' } : {})}
    >
      {children}
    </div>
  )
}
