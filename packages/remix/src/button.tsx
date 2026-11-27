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
  'aria-label'?: string
  'aria-labelledby'?: string
  'aria-describedby'?: string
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

export function Button(handle: Handle<ButtonProps & { setup?: ButtonSetup }>) {
  const setup = handle.props.setup ?? {}

  // Group appearance fills in whatever this button leaves unset, like the reference ButtonGroup context.
  const group = handle.context.get(ButtonGroup)
  group?.addEventListener('change', () => handle.update(), { signal: handle.signal })
  let {
    type = 'button',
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

  return () => {
    const {
    'aria-label': ariaLabel,
    'aria-labelledby': ariaLabelledby,
    'aria-describedby': ariaDescribedby,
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
  } = handle.props

    let groupSetup = group?.setup
    let isDisabled = disabled || loading || group?.disabled

    let spinner = loading
      ? (customSpinner ?? <span class="btn-spinner" aria-hidden="true" />)
      : null

    // While loading, the spinner takes the place of the content on its side (reference Button).
    let content = (
      <>
        {spinner && spinnerPlacement === 'start' ? spinner : startContent}
        {children}
        {spinner && spinnerPlacement === 'end' ? spinner : endContent}
      </>
    )

    let dataAttrs = {
      'data-variant': setup.variant ?? groupSetup?.variant ?? 'solid',
      'data-color': setup.color ?? groupSetup?.color ?? 'default',
      'data-size': setup.size ?? groupSetup?.size ?? 'md',
      'data-radius': setup.radius ?? groupSetup?.radius,
      ...(fullWidth ? { 'data-full-width': '' } : {}),
      ...(iconOnly ? { 'data-icon-only': '' } : {}),
      ...(disableAnimation ? { 'data-disable-animation': '' } : {}),
      ...(loading ? { 'data-loading': '' } : {}),
    }

    if (href && !isDisabled) {
      return (
        <a
          aria-label={ariaLabel}
          aria-labelledby={ariaLabelledby}
          aria-describedby={ariaDescribedby}
          href={href}
          class={cls('btn', className)}
          title={title}
          {...dataAttrs}
          mix={combineMix<HTMLAnchorElement>(mix, rippleAnchor)}
        >
          {content}
        </a>
      )
    }

    return (
      <button
        aria-label={ariaLabel}
        aria-labelledby={ariaLabelledby}
        aria-describedby={ariaDescribedby}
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
  radius?: Radius
  fullWidth?: boolean
}

export interface ButtonGroupProps {
  disabled?: boolean
  class?: string
  children?: RemixNode
}

class ButtonGroupContext extends EventTarget {
  setup: ButtonGroupSetup = {}
  disabled = false
}

export function ButtonGroup(handle: Handle<ButtonGroupProps & { setup?: ButtonGroupSetup }, ButtonGroupContext>) {
  const setup = handle.props.setup ?? {}

  let { variant, color, size, fullWidth } = setup
  const context = new ButtonGroupContext()
  context.setup = setup
  handle.context.set(context)

  return () => {
    const { disabled, class: className, children } = handle.props

    if (context.disabled !== Boolean(disabled)) {
      context.disabled = Boolean(disabled)
      // Notify after reconciliation so removed buttons cannot schedule stale renders.
      handle.queueTask(() => context.dispatchEvent(new Event('change')))
    }
    return (
      <div
        class={cls('btn-group', className)}
        role="group"
        aria-disabled={disabled || undefined}
        data-variant={variant}
        data-color={color}
        data-size={size}
        {...(fullWidth ? { 'data-full-width': '' } : {})}
      >
        {children}
      </div>
    )
  }
}
