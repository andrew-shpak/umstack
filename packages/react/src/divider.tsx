import '@umstack/core/css/divider'
import { cls } from '@umstack/core'
import type { Orientation } from '@umstack/core'
import type { Ref } from 'react'

export interface DividerProps {
  orientation?: Orientation
  color?: 'primary' | 'secondary'
  className?: string
  ref?: Ref<HTMLHRElement>
}

export function Divider({
  orientation,
  color,
  className,
  ref,
}: DividerProps) {
  return (
    <hr
      ref={ref}
      className={cls('divider', className)}
      role="separator"
      aria-orientation={orientation || 'horizontal'}
      data-orientation={orientation}
      data-color={color}
    />
  )
}
