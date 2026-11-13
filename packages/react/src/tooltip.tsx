import { describeTooltipTrigger } from '@umstack/core'
import '@umstack/core/css/tooltip'
import type { TooltipPlacement, TooltipColor, Radius } from '@umstack/core'
import { cls } from '@umstack/core'
import { useCallback, useEffect, useId, useRef, type ReactNode, type Ref } from 'react'

function getPlacementSide(placement: TooltipPlacement): string {
  if (placement.startsWith('top')) return 'top'
  if (placement.startsWith('bottom')) return 'bottom'
  if (placement.startsWith('left')) return 'left'
  return 'right'
}

export interface TooltipProps {
  content: ReactNode
  color?: TooltipColor
  radius?: Radius
  placement?: TooltipPlacement
  delay?: number
  closeDelay?: number
  showArrow?: boolean
  isDisabled?: boolean
  disableAnimation?: boolean
  className?: string
  children?: ReactNode
  ref?: Ref<HTMLElement>
}

export function Tooltip({
  content,
  color,
  radius = 'sm',
  placement = 'top',
  delay = 0,
  closeDelay = 0,
  showArrow,
  isDisabled,
  disableAnimation,
  className,
  children,
  ref,
}: TooltipProps) {
  const autoId = useId()
  const id = `tooltip-${autoId}`
  const anchorName = `--tooltip-anchor-${autoId}`
  const tooltipRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLSpanElement>(null)
  const showTimeoutRef = useRef<ReturnType<typeof setTimeout>>(undefined)
  const hideTimeoutRef = useRef<ReturnType<typeof setTimeout>>(undefined)

  const side = getPlacementSide(placement)
  const offset = showArrow ? 7 : 3

  const clearTimeouts = useCallback(() => {
    if (showTimeoutRef.current) {
      clearTimeout(showTimeoutRef.current)
      showTimeoutRef.current = undefined
    }
    if (hideTimeoutRef.current) {
      clearTimeout(hideTimeoutRef.current)
      hideTimeoutRef.current = undefined
    }
  }, [])

  const showTooltip = useCallback((delayMs: number) => {
    if (isDisabled) return
    clearTimeouts()
    showTimeoutRef.current = setTimeout(() => {
      const el = tooltipRef.current
      if (!el) return
      try {
        if (!el.matches(':popover-open')) el.showPopover()
      } catch {}
      el.setAttribute('data-open', '')
      triggerRef.current?.setAttribute('data-open', '')
      showTimeoutRef.current = undefined
    }, delayMs)
  }, [isDisabled, clearTimeouts])

  const hideTooltip = useCallback((delayMs: number) => {
    clearTimeouts()
    hideTimeoutRef.current = setTimeout(() => {
      const el = tooltipRef.current
      if (!el) return
      try {
        if (el.matches(':popover-open')) el.hidePopover()
      } catch {}
      el.removeAttribute('data-open')
      triggerRef.current?.removeAttribute('data-open')
      hideTimeoutRef.current = undefined
    }, delayMs)
  }, [clearTimeouts])

  useEffect(() => {
    return () => clearTimeouts()
  }, [clearTimeouts])

  useEffect(() => {
    if (triggerRef.current && !isDisabled) return describeTooltipTrigger(triggerRef.current, id)
  }, [isDisabled, id])

  const setRef = (el: HTMLDivElement | null) => {
    (tooltipRef as React.MutableRefObject<HTMLDivElement | null>).current = el
    if (typeof ref === 'function') {
      ref(el)
    } else if (ref && typeof ref === 'object') {
      (ref as React.MutableRefObject<HTMLElement | null>).current = el
    }
  }

  return (
    <>
      <span
        ref={triggerRef}
        className="tooltip-trigger"
        style={{ anchorName: anchorName } as React.CSSProperties}
        aria-describedby={!isDisabled ? id : undefined}
        data-disabled={isDisabled || undefined}
        onPointerEnter={() => showTooltip(delay)}
        onPointerLeave={() => hideTooltip(closeDelay)}
        onFocus={() => showTooltip(delay)}
        onBlur={() => {
          requestAnimationFrame(() => {
            if (!triggerRef.current?.contains(document.activeElement)) {
              hideTooltip(closeDelay)
            }
          })
        }}
        onKeyDown={(e) => {
          if (e.key === 'Escape') hideTooltip(0)
        }}
      >
        {children}
      </span>
      <div
        ref={setRef}
        id={id}
        className={cls('tooltip', className)}
        popover="manual"
        data-color={color}
        data-radius={radius}
        data-placement={placement}
        data-side={side}
        style={{ positionAnchor: anchorName, '--tooltip-offset': `${offset}px` } as React.CSSProperties}
        role={!isDisabled ? 'tooltip' : undefined}
        aria-hidden={isDisabled ? 'true' : undefined}
        data-disabled={isDisabled || undefined}
        data-show-arrow={showArrow || undefined}
        data-disable-animation={disableAnimation || undefined}
      >
        {showArrow && <span className="tooltip-arrow" aria-hidden="true" />}
        <div className="tooltip-content">{content}</div>
      </div>
    </>
  )
}
