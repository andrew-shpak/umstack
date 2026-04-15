import '@umstack/core/css/scroll-shadow'
import { cls } from '@umstack/core'
import type { Orientation, Size } from '@umstack/core'
import { useRef, useCallback, useEffect, useState, type ReactNode, type Ref } from 'react'

export interface ScrollShadowProps {
  size?: Size
  orientation?: Orientation
  hideScrollBar?: boolean
  className?: string
  children?: ReactNode
  ref?: Ref<HTMLDivElement>
}

export function ScrollShadow({
  size,
  orientation = 'vertical',
  hideScrollBar,
  className,
  children,
  ref,
}: ScrollShadowProps) {
  const innerRef = useRef<HTMLDivElement>(null)
  const [scroll, setScroll] = useState<string | undefined>(undefined)

  const updateScroll = useCallback(() => {
    const el = innerRef.current
    if (!el) return

    const isVertical = orientation === 'vertical'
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
  }, [orientation])

  useEffect(() => {
    updateScroll()
  }, [updateScroll])

  return (
    <div
      ref={(node) => {
        (innerRef as React.MutableRefObject<HTMLDivElement | null>).current = node
        if (typeof ref === 'function') ref(node)
        else if (ref) (ref as React.MutableRefObject<HTMLDivElement | null>).current = node
      }}
      className={cls('scroll-shadow', className)}
      data-size={size}
      data-orientation={orientation}
      data-scroll={scroll}
      {...(hideScrollBar ? { 'data-hide-scrollbar': '' } : {})}
      onScroll={updateScroll}
    >
      {children}
    </div>
  )
}
