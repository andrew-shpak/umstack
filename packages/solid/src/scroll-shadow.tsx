import '@umstack/core/css/scroll-shadow'
import { cls } from '@umstack/core'
import type { Orientation, Size } from '@umstack/core'
import { splitProps, createSignal, onMount, type ParentProps } from 'solid-js'

export interface ScrollShadowProps extends ParentProps {
  size?: Size
  orientation?: Orientation
  hideScrollBar?: boolean
  class?: string
}

export function ScrollShadow(props: ScrollShadowProps) {
  const [local, others] = splitProps(props, [
    'size', 'orientation', 'hideScrollBar', 'class', 'children',
  ])

  const [scroll, setScroll] = createSignal<string | undefined>(undefined)
  let containerRef: HTMLDivElement | undefined

  function updateScroll() {
    const el = containerRef
    if (!el) return

    const isVertical = (local.orientation ?? 'vertical') === 'vertical'
    let atStart: boolean
    let atEnd: boolean

    if (isVertical) {
      atStart = el.scrollTop <= 1
      atEnd = el.scrollTop + el.clientHeight >= el.scrollHeight - 1
    } else {
      atStart = el.scrollLeft <= 1
      atEnd = el.scrollLeft + el.clientWidth >= el.scrollWidth - 1
    }

    if (atStart && atEnd) {
      setScroll(undefined)
    } else if (atStart) {
      setScroll('end')
    } else if (atEnd) {
      setScroll('start')
    } else {
      setScroll('both')
    }
  }

  onMount(() => updateScroll())

  return (
    <div
      ref={containerRef}
      class={cls('scroll-shadow', local.class)}
      data-size={local.size}
      data-orientation={local.orientation ?? 'vertical'}
      data-scroll={scroll()}
      {...(local.hideScrollBar ? { 'data-hide-scrollbar': '' } : {})}
      onScroll={updateScroll}
      {...others}
    >
      {local.children}
    </div>
  )
}
