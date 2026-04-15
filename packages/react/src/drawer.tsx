import '@umstack/core/css/drawer'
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
  ref?: Ref<HTMLElement>
  onOpenChange?: (open: boolean) => void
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
}: DrawerProps) {
  const internalRef = useRef<HTMLElement>(null)

  const setRef = (el: HTMLElement | null) => {
    (internalRef as React.MutableRefObject<HTMLElement | null>).current = el
    if (typeof ref === 'function') {
      ref(el)
    } else if (ref && typeof ref === 'object') {
      (ref as React.MutableRefObject<HTMLElement | null>).current = el
    }
  }

  useEffect(() => {
    const el = internalRef.current
    if (!el) return

    const handleOpenChange = (e: Event) => {
      const detail = (e as CustomEvent).detail
      onOpenChange?.(detail.open)
    }

    if (onOpenChange) {
      el.addEventListener('um-open-change', handleOpenChange)
    }

    return () => {
      if (onOpenChange) {
        el.removeEventListener('um-open-change', handleOpenChange)
      }
    }
  }, [onOpenChange])

  return (
    <um-drawer
      ref={setRef}
      open={open || undefined}
      placement={placement}
      size={size}
      no-dismiss={noDismiss || undefined}
      hide-close-button={hideCloseButton || undefined}
      disable-animation={disableAnimation || undefined}
      className={className}
    >
      {children}
    </um-drawer>
  )
}

export interface DrawerHeaderProps {
  className?: string
  children?: ReactNode
  ref?: Ref<HTMLElement>
}

export function DrawerHeader({ className, children, ref }: DrawerHeaderProps) {
  return (
    <um-drawer-header ref={ref} className={className}>
      {children}
    </um-drawer-header>
  )
}

export interface DrawerBodyProps {
  className?: string
  children?: ReactNode
  ref?: Ref<HTMLElement>
}

export function DrawerBody({ className, children, ref }: DrawerBodyProps) {
  return (
    <um-drawer-body ref={ref} className={className}>
      {children}
    </um-drawer-body>
  )
}

export interface DrawerFooterProps {
  className?: string
  children?: ReactNode
  ref?: Ref<HTMLElement>
}

export function DrawerFooter({ className, children, ref }: DrawerFooterProps) {
  return (
    <um-drawer-footer ref={ref} className={className}>
      {children}
    </um-drawer-footer>
  )
}
