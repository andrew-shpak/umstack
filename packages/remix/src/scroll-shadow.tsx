import { ref } from '@remix-run/component'
import type { Handle, RemixNode, MixValue } from '@remix-run/component'
import { cls } from '@umstack/core'
import type { Orientation, Size } from '@umstack/core'
import '@umstack/core/css/scroll-shadow'

export interface ScrollShadowSetup {
  size?: Size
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
      mix={[
        mix,
        ref((node: HTMLDivElement, signal: AbortSignal) => {
          function updateScroll() {
            const isVertical = orientation === 'vertical'
            let atStart: boolean
            let atEnd: boolean

            if (isVertical) {
              atStart = node.scrollTop <= 1
              atEnd = node.scrollTop + node.clientHeight >= node.scrollHeight - 1
            } else {
              atStart = node.scrollLeft <= 1
              atEnd = node.scrollLeft + node.clientWidth >= node.scrollWidth - 1
            }

            if (atStart && atEnd) {
              delete node.dataset.scroll
            } else if (atStart) {
              node.dataset.scroll = 'end'
            } else if (atEnd) {
              node.dataset.scroll = 'start'
            } else {
              node.dataset.scroll = 'both'
            }
          }

          updateScroll()
          node.addEventListener('scroll', updateScroll, { signal })
        }),
      ]}
    >
      {children}
    </div>
  )
}
