import '@umstack/core/css/button'
import { omit } from 'solid-js'
import type { ParentProps } from 'solid-js'
import type { JSX } from '@solidjs/web'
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

declare module '@solidjs/web' {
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
  const rest = omit(props, ...BUTTON_LOCAL_KEYS)

  return (
    <um-button
      ref={props.ref}
      class={props.class}
      variant={props.variant}
      color={props.color}
      size={props.size}
      radius={props.radius}
      disabled={props.disabled || undefined}
      loading={props.loading || undefined}
      full-width={props.fullWidth || undefined}
      icon-only={props.iconOnly || undefined}
      disable-animation={props.disableAnimation || undefined}
      disable-ripple={props.disableRipple || undefined}
      spinner-placement={props.spinnerPlacement}
      href={props.href}
      type={props.type}
      name={props.name}
      value={props.value}
      form={props.form}
      title={props.title}
      onClick={props.onClick}
      {...rest}
    >
      {props.spinner != null && <span slot="spinner">{props.spinner}</span>}
      {props.children}
    </um-button>
  )
}

const BUTTON_GROUP_LOCAL_KEYS = [
  'children', 'class', 'ref', 'variant', 'color', 'size', 'fullWidth',
] as const

export function ButtonGroup(props: ButtonGroupProps) {
  const rest = omit(props, ...BUTTON_GROUP_LOCAL_KEYS)

  return (
    <um-button-group
      ref={props.ref}
      class={props.class}
      variant={props.variant}
      color={props.color}
      size={props.size}
      full-width={props.fullWidth || undefined}
      {...rest}
    >
      {props.children}
    </um-button-group>
  )
}
