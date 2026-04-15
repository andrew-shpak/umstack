import '@umstack/core/css/alert-dialog'
import type { AlertDialogSize, ModalPlacement, ModalBackdrop, SemanticColor } from '@umstack/core'
import { useEffect, useRef, type Ref, type ReactNode } from 'react'

export interface AlertDialogProps {
  open?: boolean
  size?: AlertDialogSize
  placement?: ModalPlacement
  backdrop?: ModalBackdrop
  noDismiss?: boolean
  noKeyboardDismiss?: boolean
  disableAnimation?: boolean
  className?: string
  children?: ReactNode
  ref?: Ref<HTMLElement>
  onOpenChange?: (open: boolean) => void
}

export function AlertDialog({
  open,
  size,
  placement,
  backdrop,
  noDismiss,
  noKeyboardDismiss,
  disableAnimation,
  className,
  children,
  ref,
  onOpenChange,
}: AlertDialogProps) {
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
    <um-alert-dialog
      ref={setRef}
      open={open || undefined}
      size={size}
      placement={placement}
      backdrop={backdrop}
      no-dismiss={noDismiss || undefined}
      no-keyboard-dismiss={noKeyboardDismiss || undefined}
      disable-animation={disableAnimation || undefined}
      className={className}
    >
      {children}
    </um-alert-dialog>
  )
}

export interface AlertDialogHeaderProps {
  className?: string
  children?: ReactNode
  ref?: Ref<HTMLElement>
}

export function AlertDialogHeader({ className, children, ref }: AlertDialogHeaderProps) {
  return (
    <um-alert-dialog-header ref={ref} className={className}>
      {children}
    </um-alert-dialog-header>
  )
}

export interface AlertDialogHeadingProps {
  className?: string
  children?: ReactNode
  ref?: Ref<HTMLElement>
}

export function AlertDialogHeading({ className, children, ref }: AlertDialogHeadingProps) {
  return (
    <um-alert-dialog-heading ref={ref} className={className}>
      {children}
    </um-alert-dialog-heading>
  )
}

export interface AlertDialogBodyProps {
  className?: string
  children?: ReactNode
  ref?: Ref<HTMLElement>
}

export function AlertDialogBody({ className, children, ref }: AlertDialogBodyProps) {
  return (
    <um-alert-dialog-body ref={ref} className={className}>
      {children}
    </um-alert-dialog-body>
  )
}

export interface AlertDialogFooterProps {
  className?: string
  children?: ReactNode
  ref?: Ref<HTMLElement>
}

export function AlertDialogFooter({ className, children, ref }: AlertDialogFooterProps) {
  return (
    <um-alert-dialog-footer ref={ref} className={className}>
      {children}
    </um-alert-dialog-footer>
  )
}

export interface AlertDialogIconProps {
  status?: SemanticColor
  className?: string
  children?: ReactNode
  ref?: Ref<HTMLElement>
}

export function AlertDialogIcon({ status, className, children, ref }: AlertDialogIconProps) {
  return (
    <um-alert-dialog-icon ref={ref} status={status} className={className}>
      {children}
    </um-alert-dialog-icon>
  )
}
