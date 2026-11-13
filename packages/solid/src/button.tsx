import '@umstack/core/css/button'
import { splitProps } from 'solid-js'
import type { JSX, ParentProps } from 'solid-js'
import type { ButtonVariant, SemanticColor, Size, Radius } from '@umstack/core'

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
  ref?: (el: HTMLElement) => void
  onClick?: JSX.EventHandlerUnion<HTMLElement, MouseEvent>
}

export interface ButtonGroupProps extends ParentProps {
  variant?: ButtonVariant
  color?: SemanticColor
  size?: Size
  fullWidth?: boolean
  class?: string
  ref?: (el: HTMLElement) => void
}

// ---------------------------------------------------------------------------
// JSX namespace augmentation
// ---------------------------------------------------------------------------

declare module 'solid-js' {
  namespace JSX {
    interface IntrinsicElements {
      'um-button': JSX.HTMLAttributes<HTMLElement> & {
        variant?: string
        color?: string
        size?: string
        radius?: string
        'full-width'?: boolean | string
        'icon-only'?: boolean | string
        'disable-animation'?: boolean | string
        'disable-ripple'?: boolean | string
        disabled?: boolean | string
        loading?: boolean | string
        'spinner-placement'?: string
        href?: string
        type?: string
        name?: string
        value?: string
        form?: string
        title?: string
      }
      'um-button-group': JSX.HTMLAttributes<HTMLElement> & {
        variant?: string
        color?: string
        size?: string
        'full-width'?: boolean | string
      }
    }
  }
}

// ---------------------------------------------------------------------------
// Components
// ---------------------------------------------------------------------------

const BUTTON_LOCAL_KEYS = [
  'children', 'class', 'onClick', 'ref', 'disabled', 'loading',
  'fullWidth', 'iconOnly', 'disableAnimation', 'disableRipple', 'spinner', 'spinnerPlacement',
  'variant', 'color', 'size', 'radius', 'href', 'type', 'name',
  'value', 'form', 'title',
] as const

export function Button(props: ButtonProps) {
  const [local, rest] = splitProps(props, [...BUTTON_LOCAL_KEYS])

  return (
    <um-button
      ref={local.ref}
      class={local.class}
      variant={local.variant}
      color={local.color}
      size={local.size}
      radius={local.radius}
      disabled={local.disabled || undefined}
      loading={local.loading || undefined}
      full-width={local.fullWidth || undefined}
      icon-only={local.iconOnly || undefined}
      disable-animation={local.disableAnimation || undefined}
      disable-ripple={local.disableRipple || undefined}
      spinner-placement={local.spinnerPlacement}
      href={local.href}
      type={local.type}
      name={local.name}
      value={local.value}
      form={local.form}
      title={local.title}
      onClick={local.onClick}
      {...rest}
    >
      {local.spinner != null && <span slot="spinner">{local.spinner}</span>}
      {local.children}
    </um-button>
  )
}

const BUTTON_GROUP_LOCAL_KEYS = [
  'children', 'class', 'ref', 'variant', 'color', 'size', 'fullWidth',
] as const

export function ButtonGroup(props: ButtonGroupProps) {
  const [local, rest] = splitProps(props, [...BUTTON_GROUP_LOCAL_KEYS])

  return (
    <um-button-group
      ref={local.ref}
      class={local.class}
      variant={local.variant}
      color={local.color}
      size={local.size}
      full-width={local.fullWidth || undefined}
      {...rest}
    >
      {local.children}
    </um-button-group>
  )
}
