import type { Handle, RemixNode } from '@remix-run/component'
import { cls } from '@umstack/core'
import type { CardRadius, Shadow } from '@umstack/core'
import '@umstack/core/css/card'

export interface CardSetup {
  radius?: CardRadius
  shadow?: Shadow
  fullWidth?: boolean
  hoverable?: boolean
  pressable?: boolean
  blurred?: boolean
  footerBlurred?: boolean
  disableAnimation?: boolean
  disabled?: boolean
}

export interface CardProps {
  class?: string
  children?: RemixNode
}

export function Card(handle: Handle<CardProps & { setup?: CardSetup }>) {
  const setup = handle.props.setup ?? {}

  const {
    radius,
    shadow,
    fullWidth,
    hoverable,
    pressable,
    blurred,
    footerBlurred,
    disableAnimation,
    disabled,
  } = setup

  return () => {
    const { class: className, children } = handle.props
    return (
    <div
      class={cls('card', className)}
      data-radius={radius}
      data-shadow={shadow}
      {...(fullWidth ? { 'data-full-width': '' } : {})}
      {...(hoverable ? { 'data-hoverable': '' } : {})}
      {...(pressable ? { 'data-pressable': '' } : {})}
      {...(blurred ? { 'data-blurred': '' } : {})}
      {...(footerBlurred ? { 'data-footer-blurred': '' } : {})}
      {...(disableAnimation ? { 'data-disable-animation': '' } : {})}
      data-disabled={disabled ? 'true' : undefined}
    >
      {children}
    </div>
  )
  }
}

export interface CardSlotProps {
  class?: string
  children?: RemixNode
}

export function CardHeader(handle: Handle<CardSlotProps & { setup?: {} }>) {
  const _setup = handle.props.setup ?? {}

  return () => {
    const { class: className, children } = handle.props
    return (
    <header class={cls('card-header', className)}>{children}</header>
  )
  }
}

export function CardBody(handle: Handle<CardSlotProps & { setup?: {} }>) {
  const _setup = handle.props.setup ?? {}

  return () => {
    const { class: className, children } = handle.props
    return (
    <div class={cls('card-body', className)}>{children}</div>
  )
  }
}

export function CardFooter(handle: Handle<CardSlotProps & { setup?: {} }>) {
  const _setup = handle.props.setup ?? {}

  return () => {
    const { class: className, children } = handle.props
    return (
    <footer class={cls('card-footer', className)}>{children}</footer>
  )
  }
}
