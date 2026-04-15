import '@umstack/core/css/spacer'
import { cls } from '@umstack/core'
import type { Ref } from 'react'

export interface SpacerProps {
  x?: string
  y?: string
  inline?: boolean
  className?: string
  ref?: Ref<HTMLDivElement>
}

export function Spacer({
  x,
  y,
  inline,
  className,
  ref,
}: SpacerProps) {
  return (
    <div
      ref={ref}
      className={cls('spacer', className)}
      style={{ '--spacer-x': x, '--spacer-y': y } as React.CSSProperties}
      aria-hidden="true"
      {...(inline ? { 'data-inline': '' } : {})}
    />
  )
}
