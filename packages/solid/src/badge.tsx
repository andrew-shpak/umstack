import '@umstack/core/css/badge'
import { cls } from '@umstack/core'
import type { BadgeVariant, SemanticColor, Size, BadgePlacement, BadgeShape } from '@umstack/core'
import { omit, type ParentProps } from 'solid-js'

export interface BadgeProps extends ParentProps {
  content?: string | number
  variant?: BadgeVariant
  color?: SemanticColor
  size?: Size
  placement?: BadgePlacement
  shape?: BadgeShape
  invisible?: boolean
  dot?: boolean
  showOutline?: boolean
  disableAnimation?: boolean
  class?: string
}

export function Badge(props: BadgeProps) {
  const others = omit(props,
    'content', 'variant', 'color', 'size', 'placement', 'shape',
    'invisible', 'dot', 'showOutline', 'disableAnimation',
    'class', 'children'
  )

  const contentStr = () => props.content != null ? String(props.content) : ''
  const isOneChar = () => contentStr().length === 1

  return (
    <div class={cls('badge-wrapper', props.class)} {...others}>
      {props.children}
      <span
        class="badge"
        data-variant={props.variant}
        data-color={props.color}
        data-size={props.size}
        data-placement={props.placement}
        data-shape={props.shape}
        data-invisible={props.invisible ? 'true' : undefined}
        data-show-outline={props.showOutline === false ? 'false' : undefined}
        {...(props.dot ? { 'data-dot': '' } : {})}
        {...(isOneChar() && !props.dot ? { 'data-one-char': '' } : {})}
        {...(props.disableAnimation ? { 'data-disable-animation': '' } : {})}
      >
        {props.dot ? null : contentStr()}
      </span>
    </div>
  )
}
