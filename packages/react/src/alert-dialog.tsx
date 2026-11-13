import '@umstack/core/css/alert-dialog'
import { cls } from '@umstack/core'
import type { AlertDialogSize, ModalPlacement, ModalBackdrop, SemanticColor } from '@umstack/core'
import { useEffect, useRef, type Ref, type ReactNode } from 'react'

export interface AlertDialogProps {
  'aria-label'?: string
  'aria-labelledby'?: string
  'aria-describedby'?: string
  open?: boolean
  size?: AlertDialogSize
  placement?: ModalPlacement
  backdrop?: ModalBackdrop
  noDismiss?: boolean
  noKeyboardDismiss?: boolean
  disableAnimation?: boolean
  className?: string
  children?: ReactNode
  ref?: Ref<HTMLDialogElement>
  onOpenChange?: (open: boolean) => void
}

export function AlertDialog({
  'aria-label': ariaLabel,
  'aria-labelledby': ariaLabelledby,
  'aria-describedby': ariaDescribedby,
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
      if (!noKeyboardDismiss) {
        onOpenChange?.(false)
      }
    }

    const handleClick = (e: MouseEvent) => {
      if (noDismiss) return
      if (e.target === el) {
        onOpenChange?.(false)
      }
    }

    el.addEventListener('cancel', handleCancel)
    el.addEventListener('click', handleClick)

    return () => {
      el.removeEventListener('cancel', handleCancel)
      el.removeEventListener('click', handleClick)
    }
  }, [noDismiss, noKeyboardDismiss, onOpenChange])

  return (
    <dialog
        aria-label={ariaLabel}
        aria-labelledby={ariaLabelledby}
        aria-describedby={ariaDescribedby}
      ref={setRef}
      className={cls('alert-dialog', className)}
      role="alertdialog"
      data-size={size}
      data-placement={placement}
      data-backdrop={backdrop}
      {...(disableAnimation ? { 'data-disable-animation': '' } : {})}
    >
      {children}
    </dialog>
  )
}

export interface AlertDialogHeaderProps {
  className?: string
  children?: ReactNode
  ref?: Ref<HTMLElement>
}

export function AlertDialogHeader({ className, children, ref }: AlertDialogHeaderProps) {
  return (
    <header ref={ref} className={cls('alert-dialog-header', className)}>
      {children}
    </header>
  )
}

export interface AlertDialogHeadingProps {
  className?: string
  children?: ReactNode
  ref?: Ref<HTMLHeadingElement>
}

export function AlertDialogHeading({ className, children, ref }: AlertDialogHeadingProps) {
  return (
    <h2 ref={ref} className={cls('alert-dialog-heading', className)}>
      {children}
    </h2>
  )
}

export interface AlertDialogBodyProps {
  className?: string
  children?: ReactNode
  ref?: Ref<HTMLDivElement>
}

export function AlertDialogBody({ className, children, ref }: AlertDialogBodyProps) {
  return (
    <div ref={ref} className={cls('alert-dialog-body', className)}>
      {children}
    </div>
  )
}

export interface AlertDialogFooterProps {
  className?: string
  children?: ReactNode
  ref?: Ref<HTMLElement>
}

export function AlertDialogFooter({ className, children, ref }: AlertDialogFooterProps) {
  return (
    <footer ref={ref} className={cls('alert-dialog-footer', className)}>
      {children}
    </footer>
  )
}

export interface AlertDialogIconProps {
  status?: SemanticColor
  className?: string
  children?: ReactNode
  ref?: Ref<HTMLDivElement>
}

export function AlertDialogIcon({ status, className, children, ref }: AlertDialogIconProps) {
  return (
    <div ref={ref} className={cls('alert-dialog-icon', className)} data-status={status} aria-hidden="true">
      {children}
    </div>
  )
}
