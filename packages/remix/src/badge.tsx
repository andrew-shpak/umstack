import type { Handle, RemixNode } from '@remix-run/component'
import { cls } from '@umstack/core'
import type { BadgeVariant, SemanticColor, Size, BadgePlacement, BadgeShape } from '@umstack/core'
import '@umstack/core/css/badge'

export interface BadgeSetup {
  variant?: BadgeVariant
  color?: SemanticColor
  size?: Size
  placement?: BadgePlacement
  shape?: BadgeShape
  showOutline?: boolean
  disableAnimation?: boolean
}

export interface BadgeProps {
  content?: string | number
  invisible?: boolean
  dot?: boolean
  children?: RemixNode
  class?: string
}

export function Badge(handle: Handle<BadgeProps & { setup?: BadgeSetup }>) {
  const setup = handle.props.setup ?? {}

  const {
    variant,
    color,
    size,
    placement,
    shape,
    showOutline,
    disableAnimation,
  } = setup

  return () => {
    const { content, invisible, dot, children, class: className } = handle.props

    const contentStr = content != null ? String(content) : ''
    const isOneChar = contentStr.length === 1

    return (
      <div class={cls('badge-wrapper', className)}>
        {children}
        <span
          class="badge"
          data-variant={variant}
          data-color={color}
          data-size={size}
          data-placement={placement}
          data-shape={shape}
          data-invisible={invisible ? 'true' : undefined}
          data-show-outline={showOutline === false ? 'false' : undefined}
          {...(dot ? { 'data-dot': '' } : {})}
          {...(isOneChar && !dot ? { 'data-one-char': '' } : {})}
          {...(disableAnimation ? { 'data-disable-animation': '' } : {})}
        >
          {dot ? null : contentStr}
        </span>
      </div>
    )
  }
}
