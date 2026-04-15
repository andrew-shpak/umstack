import '@umstack/core/css/code'
import { cls } from '@umstack/core'
import type { SemanticColor, Size, Radius } from '@umstack/core'
import type { ReactNode, Ref } from 'react'

export interface CodeProps {
  color?: SemanticColor
  size?: Size
  radius?: Radius
  className?: string
  children?: ReactNode
  ref?: Ref<HTMLElement>
}

export function Code({
  color,
  size,
  radius,
  className,
  children,
  ref,
}: CodeProps) {
  return (
    <code
      ref={ref}
      className={cls('code', className)}
      data-color={color}
      data-size={size}
      data-radius={radius}
    >
      {children}
    </code>
  )
}
