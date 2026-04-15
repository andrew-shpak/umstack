import '@umstack/core/css/drawer'
import { cls, xIcon } from '@umstack/core'
import type { DrawerSize, DrawerPlacement } from '@umstack/core'
import { useEffect, useRef, type Ref, type ReactNode } from 'react'

export interface DrawerProps {
  open?: boolean
  placement?: DrawerPlacement
  size?: DrawerSize
  noDismiss?: boolean
  hideCloseButton?: boolean
  disableAnimation?: boolean
  className?: string
  children?: ReactNode
  ref?: Ref<HTMLDialogElement>
  onOpenChange?: (open: boolean) => void
  onClose?: () => void
}

export function Drawer({
  open,
  placement,
  size,
  noDismiss,
  hideCloseButton,
  disableAnimation,
  className,
  children,
  ref,
  onOpenChange,
  onClose,
}: DrawerProps) {
  const internalRef = useRef<HTMLDialogElement>(null)

  const setRef = (el: HTMLDialogElement | null) => {
    (internalRef as React.MutableRefObject<HTMLDialogElement | null>).current = el
    if (typeof ref === 'function') {
      ref(el)
    } else if (ref && typeof ref === 'object') {
      (ref as React.MutableRefObject<HTMLDialogElement | null>).current = el
    }
  }

  useEffect(() => {
    const el = internalRef.current
    if (!el) return

    if (open) {
      if (!el.open) {
        el.showModal()
      }
    } else {
      if (el.open) {
        el.close()
      }
    }
  }, [open])

  useEffect(() => {
    const el = internalRef.current
    if (!el) return

    const handleCancel = (e: Event) => {
      e.preventDefault()
      if (!noDismiss) {
        onOpenChange?.(false)
        onClose?.()
      }
    }

    const handleClick = (e: MouseEvent) => {
      if (noDismiss) return
      if (e.target === el) {
        onOpenChange?.(false)
        onClose?.()
      }
    }

    el.addEventListener('cancel', handleCancel)
    el.addEventListener('click', handleClick)

    return () => {
      el.removeEventListener('cancel', handleCancel)
      el.removeEventListener('click', handleClick)
    }
  }, [noDismiss, onOpenChange, onClose])

  return (
    <dialog
      ref={setRef}
      className={cls('drawer', className)}
      data-placement={placement}
      data-size={size}
      {...(disableAnimation ? { 'data-disable-animation': '' } : {})}
    >
      {!hideCloseButton && (
        <button
          className="drawer-close"
          type="button"
          aria-label="Close"
          onClick={() => {
            onOpenChange?.(false)
            onClose?.()
          }}
        >
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d={xIcon} />
          </svg>
        </button>
      )}
      {children}
    </dialog>
  )
}

export interface DrawerHeaderProps {
  className?: string
  children?: ReactNode
  ref?: Ref<HTMLElement>
}

export function DrawerHeader({ className, children, ref }: DrawerHeaderProps) {
  return (
    <header ref={ref} className={cls('drawer-header', className)}>
      {children}
    </header>
  )
}

export interface DrawerBodyProps {
  className?: string
  children?: ReactNode
  ref?: Ref<HTMLDivElement>
}

export function DrawerBody({ className, children, ref }: DrawerBodyProps) {
  return (
    <div ref={ref} className={cls('drawer-body', className)}>
      {children}
    </div>
  )
}

export interface DrawerFooterProps {
  className?: string
  children?: ReactNode
  ref?: Ref<HTMLElement>
}

export function DrawerFooter({ className, children, ref }: DrawerFooterProps) {
  return (
    <footer ref={ref} className={cls('drawer-footer', className)}>
      {children}
    </footer>
  )
}
