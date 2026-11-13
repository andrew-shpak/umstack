import '@umstack/core/css/dropdown'
import { cls } from '@umstack/core'
import { useEffect, useId, useRef, type ReactNode, type Ref, type MouseEventHandler } from 'react'

export interface DropdownProps {
  trigger?: ReactNode
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  disableAnimation?: boolean
  className?: string
  children?: ReactNode
  ref?: Ref<HTMLElement>
}

export function Dropdown({
  trigger,
  open,
  defaultOpen,
  onOpenChange,
  disableAnimation,
  className,
  children,
  ref,
}: DropdownProps) {
  const autoId = useId()
  const id = `dropdown-${autoId}`
  const triggerId = `dropdown-trigger-${autoId}`
  const menuRef = useRef<HTMLDivElement>(null)
  const controlled = open !== undefined

  useEffect(() => {
    const el = menuRef.current
    if (!el) return

    if (!controlled && defaultOpen) {
      try { el.showPopover() } catch {}
    }
  }, [])

  useEffect(() => {
    const el = menuRef.current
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
    const el = menuRef.current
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
    (menuRef as React.MutableRefObject<HTMLDivElement | null>).current = el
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
          id={triggerId}
          type="button"
          className="dropdown-trigger"
          popoverTarget={!controlled ? id : undefined}
          aria-controls={id}
          aria-haspopup="menu"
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
        ref={setRef}
        id={id}
        className={cls('dropdown', className)}
        popover={controlled ? 'manual' : 'auto'}
        role="menu"
        aria-labelledby={triggerId}
        data-disable-animation={disableAnimation || undefined}
      >
        {children}
      </div>
    </>
  )
}

export interface DropdownItemProps {
  active?: boolean
  disabled?: boolean
  danger?: boolean
  className?: string
  children?: ReactNode
  ref?: Ref<HTMLButtonElement>
  onClick?: MouseEventHandler<HTMLButtonElement>
}

export function DropdownItem({
  active,
  disabled,
  danger,
  className,
  children,
  ref,
  onClick,
}: DropdownItemProps) {
  return (
    <button type="button" disabled={disabled}
      ref={ref}
      className={cls('dropdown-item', className)}
      role="menuitem"
      tabIndex={disabled ? -1 : 0}
      data-active={active ? 'true' : undefined}
      data-disabled={disabled ? 'true' : undefined}
      data-danger={danger ? 'true' : undefined}
      onClick={onClick}
    >
      {children}
    </button>
  )
}
