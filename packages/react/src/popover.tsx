import '@umstack/core/css/popover'
import type { PopoverPlacement } from '@umstack/core'
import { cls } from '@umstack/core'
import { useEffect, useId, useRef, type ReactNode, type Ref } from 'react'

export interface PopoverProps {
  'aria-label'?: string
  'aria-labelledby'?: string
  'aria-describedby'?: string
  id?: string
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  placement?: PopoverPlacement
  showArrow?: boolean
  role?: 'dialog' | 'menu' | 'listbox' | 'tooltip' | 'alertdialog' | 'tree'
  disableAnimation?: boolean
  trigger?: ReactNode
  className?: string
  children?: ReactNode
  ref?: Ref<HTMLElement>
}

export function Popover({
  'aria-label': ariaLabel,
  'aria-labelledby': ariaLabelledby,
  'aria-describedby': ariaDescribedby,
  id: propsId,
  open,
  defaultOpen,
  onOpenChange,
  placement = 'bottom',
  showArrow,
  role = 'dialog',
  disableAnimation,
  trigger,
  className,
  children,
  ref,
}: PopoverProps) {
  const autoId = useId()
  const resolvedId = propsId || `popover-${autoId}`
  const popoverRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const controlled = open !== undefined

  useEffect(() => {
    const el = popoverRef.current
    if (!el) return

    if (!controlled && defaultOpen) {
      try { el.showPopover() } catch {}
    }
  }, [])

  useEffect(() => {
    const el = popoverRef.current
    if (!el || !controlled) return

    try {
      if (open && !el.matches(':popover-open')) {
        el.showPopover()
      } else if (!open && el.matches(':popover-open')) {
        el.hidePopover()
      }
    } catch {}
  }, [open, controlled])

  useEffect(() => {
    const el = popoverRef.current
    if (!el) return

    const handleToggle = (e: Event) => {
      const toggleEvent = e as ToggleEvent
      const nextOpen = toggleEvent.newState === 'open'
      onOpenChange?.(nextOpen)
    }

    el.addEventListener('toggle', handleToggle)
    return () => el.removeEventListener('toggle', handleToggle)
  }, [onOpenChange])

  const setRef = (el: HTMLDivElement | null) => {
    (popoverRef as React.MutableRefObject<HTMLDivElement | null>).current = el
    if (typeof ref === 'function') {
      ref(el)
    } else if (ref && typeof ref === 'object') {
      (ref as React.MutableRefObject<HTMLElement | null>).current = el
    }
  }

  return (
    <>
      {trigger && (
        <button
          ref={triggerRef}
          type="button"
          className="popover-trigger"
          popoverTarget={!controlled ? resolvedId : undefined}
          aria-controls={resolvedId}
          aria-haspopup={role as 'dialog' | 'menu' | 'listbox' | 'tree' | 'true'}
          aria-expanded={controlled ? Boolean(open) : undefined}
          onClick={(e) => {
            if (!controlled) return
            e.preventDefault()
            onOpenChange?.(!open)
          }}
        >
          {trigger}
        </button>
      )}
      <div
        aria-label={ariaLabel}
        aria-labelledby={ariaLabelledby}
        aria-describedby={ariaDescribedby}
        ref={setRef}
        id={resolvedId}
        className={cls('popover', className)}
        popover={controlled ? 'manual' : 'auto'}
        role={role}
        data-placement={placement}
        data-disable-animation={disableAnimation || undefined}
      >
        {showArrow && <span className="popover-arrow" aria-hidden="true" />}
        {children}
      </div>
    </>
  )
}
