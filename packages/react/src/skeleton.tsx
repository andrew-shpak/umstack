import '@umstack/core/css/skeleton'
import { cls } from '@umstack/core'
import type { Radius } from '@umstack/core'
import type { ReactNode, Ref } from 'react'

export interface SkeletonProps {
  isLoaded?: boolean
  radius?: Radius
  disableAnimation?: boolean
  className?: string
  children?: ReactNode
  ref?: Ref<HTMLDivElement>
}

export function Skeleton({
  isLoaded,
  radius,
  disableAnimation,
  className,
  children,
  ref,
}: SkeletonProps) {
  return (
    <div
      ref={ref}
      className={cls('skeleton', className)}
      data-loaded={isLoaded ? 'true' : undefined}
      data-radius={radius}
      {...(disableAnimation ? { 'data-disable-animation': '' } : {})}
    >
      {children}
    </div>
  )
}
