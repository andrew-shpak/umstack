import type { Handle, RemixNode, MixValue } from '@remix-run/component'
import { cls } from '@umstack/core'
import type { Radius } from '@umstack/core'
import '@umstack/core/css/skeleton'

export interface SkeletonSetup {
  radius?: Radius
  disableAnimation?: boolean
}

export interface SkeletonProps {
  loaded?: boolean
  class?: string
  children?: RemixNode
  mix?: MixValue<HTMLDivElement>
}

export function Skeleton(handle: Handle, setup: SkeletonSetup = {}) {
  let { radius, disableAnimation } = setup

  return ({ loaded, class: className, children, mix }: SkeletonProps) => (
    <div
      class={cls('skeleton', className)}
      data-loaded={loaded ? 'true' : undefined}
      data-radius={radius}
      {...(disableAnimation && { 'data-disable-animation': '' })}
      mix={mix}
    >
      {children}
    </div>
  )
}
