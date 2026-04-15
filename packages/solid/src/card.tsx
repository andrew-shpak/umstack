import '@umstack/core/css/card'
import { cls } from '@umstack/core'
import type { CardRadius, Shadow } from '@umstack/core'
import { splitProps, type ParentProps } from 'solid-js'

export interface CardProps extends ParentProps {
  radius?: CardRadius
  shadow?: Shadow
  fullWidth?: boolean
  hoverable?: boolean
  pressable?: boolean
  blurred?: boolean
  footerBlurred?: boolean
  disableAnimation?: boolean
  disabled?: boolean
  class?: string
}

export function Card(props: CardProps) {
  const [local, others] = splitProps(props, [
    'radius', 'shadow', 'fullWidth', 'hoverable', 'pressable',
    'blurred', 'footerBlurred', 'disableAnimation', 'disabled',
    'class', 'children',
  ])

  return (
    <div
      class={cls('card', local.class)}
      data-radius={local.radius}
      data-shadow={local.shadow}
      {...(local.fullWidth ? { 'data-full-width': '' } : {})}
      {...(local.hoverable ? { 'data-hoverable': '' } : {})}
      {...(local.pressable ? { 'data-pressable': '' } : {})}
      {...(local.blurred ? { 'data-blurred': '' } : {})}
      {...(local.footerBlurred ? { 'data-footer-blurred': '' } : {})}
      {...(local.disableAnimation ? { 'data-disable-animation': '' } : {})}
      data-disabled={local.disabled ? 'true' : undefined}
      {...others}
    >
      {local.children}
    </div>
  )
}

export interface CardHeaderProps extends ParentProps {
  class?: string
}

export function CardHeader(props: CardHeaderProps) {
  const [local, others] = splitProps(props, ['class', 'children'])
  return (
    <header class={cls('card-header', local.class)} {...others}>
      {local.children}
    </header>
  )
}

export interface CardBodyProps extends ParentProps {
  class?: string
}

export function CardBody(props: CardBodyProps) {
  const [local, others] = splitProps(props, ['class', 'children'])
  return (
    <div class={cls('card-body', local.class)} {...others}>
      {local.children}
    </div>
  )
}

export interface CardFooterProps extends ParentProps {
  class?: string
}

export function CardFooter(props: CardFooterProps) {
  const [local, others] = splitProps(props, ['class', 'children'])
  return (
    <footer class={cls('card-footer', local.class)} {...others}>
      {local.children}
    </footer>
  )
}
