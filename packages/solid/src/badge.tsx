import '@umstack/core/css/badge'
import { cls } from '@umstack/core'
import type { BadgeVariant, SemanticColor, Size, BadgePlacement, BadgeShape } from '@umstack/core'
import { splitProps, type ParentProps } from 'solid-js'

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
  const [local, others] = splitProps(props, [
    'content', 'variant', 'color', 'size', 'placement', 'shape',
    'invisible', 'dot', 'showOutline', 'disableAnimation',
    'class', 'children',
  ])

  const contentStr = () => local.content != null ? String(local.content) : ''
  const isOneChar = () => contentStr().length === 1

  return (
    <div class={cls('badge-wrapper', local.class)} {...others}>
      {local.children}
      <span
        class="badge"
        data-variant={local.variant}
        data-color={local.color}
        data-size={local.size}
        data-placement={local.placement}
        data-shape={local.shape}
        data-invisible={local.invisible ? 'true' : undefined}
        data-show-outline={local.showOutline === false ? 'false' : undefined}
        {...(local.dot ? { 'data-dot': '' } : {})}
        {...(isOneChar() && !local.dot ? { 'data-one-char': '' } : {})}
        {...(local.disableAnimation ? { 'data-disable-animation': '' } : {})}
      >
        {local.dot ? null : contentStr()}
      </span>
    </div>
  )
}
