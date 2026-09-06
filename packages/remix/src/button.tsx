import { ref } from '@remix-run/component'
import type { Handle, MixValue, RemixNode } from '@remix-run/component'
import { cls, triggerRipple } from '@umstack/core'
import type { ButtonVariant, Radius, SemanticColor, Size } from '@umstack/core'
import '@umstack/core/css/button'
import '@umstack/core/css/ripple'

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
  disableRipple?: boolean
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
  spinner?: RemixNode
  class?: string
  children?: RemixNode
  mix?: MixValue<HTMLElement>
}

function combineMix<T extends HTMLElement>(
  userMix: MixValue<HTMLElement> | undefined,
  rippleRef: MixValue<T>,
): MixValue<T> {
  if (!userMix) return rippleRef
  const base = Array.isArray(userMix) ? userMix : [userMix]
  return [...base, rippleRef] as MixValue<T>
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
    disableRipple,
  } = setup

  function attachRippleHandler(node: HTMLElement, signal: AbortSignal) {
    if (disableRipple || disableAnimation) return
    node.addEventListener('pointerdown', (e) => {
      if (e.button !== 0) return
      if (node.hasAttribute('disabled') || node.getAttribute('aria-disabled') === 'true') return
      triggerRipple(node, e)
    }, { signal })
  }

  let rippleAnchor = ref((node: HTMLAnchorElement, signal: AbortSignal) => attachRippleHandler(node, signal))
  let rippleButton = ref((node: HTMLButtonElement, signal: AbortSignal) => attachRippleHandler(node, signal))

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
    spinner: customSpinner,
    class: className,
    children,
    mix,
  }: ButtonProps) => {
    let isDisabled = disabled || loading

    let spinner = loading
      ? (customSpinner ?? <span class="btn-spinner" aria-hidden="true" />)
      : null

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
          mix={combineMix<HTMLAnchorElement>(mix, rippleAnchor)}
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
        aria-busy={loading || undefined}
        {...dataAttrs}
        mix={combineMix<HTMLButtonElement>(mix, rippleButton)}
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
