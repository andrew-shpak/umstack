import '@umstack/core/css/card'
import { cls } from '@umstack/core'
import type { CardRadius, Shadow } from '@umstack/core'
import { omit, type ParentProps } from 'solid-js'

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
  const others = omit(props,
    'radius', 'shadow', 'fullWidth', 'hoverable', 'pressable',
    'blurred', 'footerBlurred', 'disableAnimation', 'disabled',
    'class', 'children'
  )

  return (
    <div
      class={cls('card', props.class)}
      data-radius={props.radius}
      data-shadow={props.shadow}
      {...(props.fullWidth ? { 'data-full-width': '' } : {})}
      {...(props.hoverable ? { 'data-hoverable': '' } : {})}
      {...(props.pressable ? { 'data-pressable': '' } : {})}
      {...(props.blurred ? { 'data-blurred': '' } : {})}
      {...(props.footerBlurred ? { 'data-footer-blurred': '' } : {})}
      {...(props.disableAnimation ? { 'data-disable-animation': '' } : {})}
      data-disabled={props.disabled ? 'true' : undefined}
      {...others}
    >
      {props.children}
    </div>
  )
}

export interface CardHeaderProps extends ParentProps {
  class?: string
}

export function CardHeader(props: CardHeaderProps) {
  const others = omit(props, 'class', 'children')
  return (
    <header class={cls('card-header', props.class)} {...others}>
      {props.children}
    </header>
  )
}

export interface CardBodyProps extends ParentProps {
  class?: string
}

export function CardBody(props: CardBodyProps) {
  const others = omit(props, 'class', 'children')
  return (
    <div class={cls('card-body', props.class)} {...others}>
      {props.children}
    </div>
  )
}

export interface CardFooterProps extends ParentProps {
  class?: string
}

export function CardFooter(props: CardFooterProps) {
  const others = omit(props, 'class', 'children')
  return (
    <footer class={cls('card-footer', props.class)} {...others}>
      {props.children}
    </footer>
  )
}
