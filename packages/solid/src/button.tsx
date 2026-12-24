import '@umstack/core/css/button'
import '@umstack/core/css/ripple'
import { cls, triggerRipple } from '@umstack/core'
import type { ButtonVariant, SemanticColor, Size, Radius } from '@umstack/core'
import { createContext, omit, Show, untrack, useContext } from 'solid-js'
import type { ParentProps } from 'solid-js'
import type { JSX } from '@solidjs/web'
import { callHandler } from './events.js'

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface ButtonProps extends ParentProps {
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
  disableAnimation?: boolean
  disableRipple?: boolean
  spinner?: JSX.Element
  spinnerPlacement?: 'start' | 'end'
  href?: string
  type?: 'submit' | 'reset' | 'button'
  name?: string
  value?: string
  form?: string
  title?: string
  class?: string
  ref?: (el: HTMLButtonElement | HTMLAnchorElement) => void
  onClick?: JSX.EventHandlerUnion<HTMLButtonElement | HTMLAnchorElement, MouseEvent>
}

export interface ButtonGroupProps extends ParentProps {
  'aria-label'?: string
  'aria-labelledby'?: string
  'aria-describedby'?: string
  variant?: ButtonVariant
  color?: SemanticColor
  size?: Size
  radius?: Radius
  disabled?: boolean
  fullWidth?: boolean
  class?: string
  ref?: (el: HTMLDivElement) => void
}

// ---------------------------------------------------------------------------
// Group context
// ---------------------------------------------------------------------------

interface ButtonGroupContextValue {
  variant: () => ButtonVariant | undefined
  color: () => SemanticColor | undefined
  size: () => Size | undefined
  radius: () => Radius | undefined
  disabled: () => boolean | undefined
}

const ButtonGroupContext = createContext<ButtonGroupContextValue | null>(null)

// ---------------------------------------------------------------------------
// Components
// ---------------------------------------------------------------------------

const BUTTON_LOCAL_KEYS = [
  'aria-label', 'aria-labelledby', 'aria-describedby',
  'children', 'class', 'onClick', 'ref', 'disabled', 'loading',
  'fullWidth', 'iconOnly', 'disableAnimation', 'disableRipple', 'spinner', 'spinnerPlacement',
  'variant', 'color', 'size', 'radius', 'href', 'type', 'name',
  'value', 'form', 'title',
] as const

export function Button(props: ButtonProps) {
  const rest = omit(props, ...BUTTON_LOCAL_KEYS)
  const group = useContext(ButtonGroupContext)

  const variant = () => props.variant ?? group?.variant() ?? 'solid'
  const color = () => props.color ?? group?.color() ?? 'default'
  const size = () => props.size ?? group?.size() ?? 'md'
  const radius = () => props.radius ?? group?.radius()
  const isDisabled = () => Boolean(props.disabled || group?.disabled())
  const inactive = () => Boolean(isDisabled() || props.loading)
  const placement = () => props.spinnerPlacement ?? 'start'

  const handleRef = (node: HTMLButtonElement | HTMLAnchorElement) => {
    untrack(() => props.ref?.(node))
  }

  const handleClick: JSX.EventHandler<HTMLButtonElement | HTMLAnchorElement, MouseEvent> = (e) => {
    if (inactive()) {
      e.preventDefault()
      e.stopPropagation()
      return
    }
    callHandler(props.onClick, e)
  }

  const handlePointerDown: JSX.EventHandler<HTMLButtonElement | HTMLAnchorElement, PointerEvent> = (e) => {
    if (e.button !== 0) return
    if (props.disableRipple || props.disableAnimation || inactive()) return
    triggerRipple(e.currentTarget, e)
  }

  return (
    <Show
      when={props.href}
      fallback={
        <button
          {...rest}
          ref={handleRef}
          type={props.type ?? 'button'}
          class={cls('btn', props.class)}
          name={props.name}
          value={props.value}
          form={props.form}
          title={props.title}
          disabled={inactive()}
          aria-label={props['aria-label']}
          aria-labelledby={props['aria-labelledby']}
          aria-describedby={props['aria-describedby']}
          aria-busy={props.loading ? 'true' : undefined}
          data-variant={variant()}
          data-color={color()}
          data-size={size()}
          data-radius={radius()}
          data-full-width={props.fullWidth ? '' : undefined}
          data-icon-only={props.iconOnly ? '' : undefined}
          data-disable-animation={props.disableAnimation ? '' : undefined}
          data-loading={props.loading ? 'true' : undefined}
          data-disabled={inactive() ? 'true' : undefined}
          onClick={handleClick}
          onPointerDown={handlePointerDown}
        >
          <Show when={props.loading && placement() === 'start'}>
            {props.spinner != null ? props.spinner : <span class="btn-spinner" aria-hidden="true" />}
          </Show>
          {props.children}
          <Show when={props.loading && placement() === 'end'}>
            {props.spinner != null ? props.spinner : <span class="btn-spinner" aria-hidden="true" />}
          </Show>
        </button>
      }
    >
      <a
        {...rest}
        ref={handleRef}
        class={cls('btn', props.class)}
        href={inactive() ? undefined : props.href}
        title={props.title}
        aria-label={props['aria-label']}
        aria-labelledby={props['aria-labelledby']}
        aria-describedby={props['aria-describedby']}
        aria-disabled={inactive() ? 'true' : undefined}
        aria-busy={props.loading ? 'true' : undefined}
        tabindex={inactive() ? -1 : undefined}
        data-variant={variant()}
        data-color={color()}
        data-size={size()}
        data-radius={radius()}
        data-full-width={props.fullWidth ? '' : undefined}
        data-icon-only={props.iconOnly ? '' : undefined}
        data-disable-animation={props.disableAnimation ? '' : undefined}
        data-loading={props.loading ? 'true' : undefined}
        data-disabled={inactive() ? 'true' : undefined}
        onClick={handleClick}
        onPointerDown={handlePointerDown}
      >
        <Show when={props.loading && placement() === 'start'}>
          {props.spinner != null ? props.spinner : <span class="btn-spinner" aria-hidden="true" />}
        </Show>
        {props.children}
        <Show when={props.loading && placement() === 'end'}>
          {props.spinner != null ? props.spinner : <span class="btn-spinner" aria-hidden="true" />}
        </Show>
      </a>
    </Show>
  )
}

const BUTTON_GROUP_LOCAL_KEYS = [
  'aria-label', 'aria-labelledby', 'aria-describedby',
  'children', 'class', 'ref', 'variant', 'color', 'size', 'radius', 'disabled', 'fullWidth',
] as const

export function ButtonGroup(props: ButtonGroupProps) {
  const rest = omit(props, ...BUTTON_GROUP_LOCAL_KEYS)
  const context: ButtonGroupContextValue = {
    variant: () => props.variant,
    color: () => props.color,
    size: () => props.size,
    radius: () => props.radius,
    disabled: () => props.disabled,
  }

  return (
    <ButtonGroupContext value={context}>
      <div
        {...rest}
        ref={(node: HTMLDivElement) => {
          untrack(() => props.ref?.(node))
        }}
        class={cls('btn-group', props.class)}
        role="group"
        aria-label={props['aria-label']}
        aria-labelledby={props['aria-labelledby']}
        aria-describedby={props['aria-describedby']}
        aria-disabled={props.disabled ? 'true' : undefined}
        data-variant={props.variant}
        data-color={props.color}
        data-size={props.size}
        data-radius={props.radius}
        data-full-width={props.fullWidth ? '' : undefined}
      >
        {props.children}
      </div>
    </ButtonGroupContext>
  )
}
