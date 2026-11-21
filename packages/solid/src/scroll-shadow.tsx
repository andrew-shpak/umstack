import '@umstack/core/css/scroll-shadow'
import { cls } from '@umstack/core'
import type { Orientation, Size } from '@umstack/core'
import { omit, createSignal, onSettled, type ParentProps } from 'solid-js'

export interface ScrollShadowProps extends ParentProps {
  size?: Size
  orientation?: Orientation
  hideScrollBar?: boolean
  class?: string
}

export function ScrollShadow(props: ScrollShadowProps) {
  const others = omit(props,
    'size', 'orientation', 'hideScrollBar', 'class', 'children'
  )

  const [scroll, setScroll] = createSignal<string | undefined>(undefined)
  let containerRef: HTMLDivElement | undefined

  function updateScroll() {
    const el = containerRef
    if (!el) return

    const isVertical = (props.orientation ?? 'vertical') === 'vertical'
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

  onSettled(() => updateScroll())

  return (
    <div
      ref={containerRef}
      class={cls('scroll-shadow', props.class)}
      data-size={props.size}
      data-orientation={props.orientation ?? 'vertical'}
      data-scroll={scroll()}
      {...(props.hideScrollBar ? { 'data-hide-scrollbar': '' } : {})}
      onScroll={updateScroll}
      {...others}
    >
      {props.children}
    </div>
  )
}
