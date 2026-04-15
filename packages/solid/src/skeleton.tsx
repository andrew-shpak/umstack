import '@umstack/core/css/skeleton'
import { cls } from '@umstack/core'
import type { Radius } from '@umstack/core'
import { splitProps, type ParentProps } from 'solid-js'

export interface SkeletonProps extends ParentProps {
  isLoaded?: boolean
  radius?: Radius
  disableAnimation?: boolean
  class?: string
}

export function Skeleton(props: SkeletonProps) {
  const [local, others] = splitProps(props, [
    'isLoaded',
    'radius',
    'disableAnimation',
    'class',
    'children',
  ])

  return (
    <div
      class={cls('skeleton', local.class)}
      data-loaded={local.isLoaded ? 'true' : undefined}
      data-radius={local.radius}
      {...(local.disableAnimation ? { 'data-disable-animation': '' } : {})}
      {...others}
    >
      {local.children}
    </div>
  )
}
