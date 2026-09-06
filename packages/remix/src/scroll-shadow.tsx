import { ref } from '@remix-run/component'
import type { Handle, RemixNode, MixValue } from '@remix-run/component'
import { cls, cssLength, observeScrollShadow } from '@umstack/core'
import type { Orientation, Size } from '@umstack/core'
import '@umstack/core/css/scroll-shadow'

export interface ScrollShadowSetup {
  size?: Size | number
  orientation?: Orientation
  hideScrollBar?: boolean
}

export interface ScrollShadowProps {
  class?: string
  children?: RemixNode
  mix?: MixValue<HTMLDivElement>
}

export function ScrollShadow(handle: Handle, setup: ScrollShadowSetup = {}) {
  let { size, orientation = 'vertical', hideScrollBar } = setup

  return ({ class: className, children, mix }: ScrollShadowProps) => (
    <div
      class={cls('scroll-shadow', className)}
      data-size={size}
      data-orientation={orientation}
      {...(hideScrollBar ? { 'data-hide-scrollbar': '' } : {})}
      style={typeof size === 'number' ? { '--scroll-shadow-size': cssLength(size) } : undefined}
      mix={[ref((node: HTMLDivElement, signal) => {
        const cleanup = observeScrollShadow(node, () => orientation)
        signal.addEventListener('abort', cleanup, { once: true })
      }), ...(Array.isArray(mix) ? mix : mix ? [mix] : [])]}
    >
      {children}
    </div>
  )
}
