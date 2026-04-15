import '@umstack/core/css/badge'
import { cls } from '@umstack/core'
import type { BadgeVariant, SemanticColor, Size, BadgePlacement, BadgeShape } from '@umstack/core'
import type { ReactNode, Ref } from 'react'

export interface BadgeProps {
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
  className?: string
  children?: ReactNode
  ref?: Ref<HTMLDivElement>
}

export function Badge({
  content,
  variant,
  color,
  size,
  placement,
  shape,
  invisible,
  dot,
  showOutline,
  disableAnimation,
  className,
  children,
  ref,
}: BadgeProps) {
  const contentStr = content != null ? String(content) : ''
  const isOneChar = contentStr.length === 1

  return (
    <div ref={ref} className={cls('badge-wrapper', className)}>
      {children}
      <span
        className="badge"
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
