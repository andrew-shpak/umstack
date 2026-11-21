import '@umstack/core/css/skeleton'
import { cls } from '@umstack/core'
import type { Radius } from '@umstack/core'
import { omit, type ParentProps } from 'solid-js'

export interface SkeletonProps extends ParentProps {
  isLoaded?: boolean
  radius?: Radius
  disableAnimation?: boolean
  class?: string
}

export function Skeleton(props: SkeletonProps) {
  const others = omit(props,
    'isLoaded',
    'radius',
    'disableAnimation',
    'class',
    'children'
  )

  return (
    <div
      class={cls('skeleton', props.class)}
      data-loaded={props.isLoaded ? 'true' : undefined}
      data-radius={props.radius}
      {...(props.disableAnimation ? { 'data-disable-animation': '' } : {})}
      {...others}
    >
      {props.children}
    </div>
  )
}
