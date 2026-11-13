import '@umstack/core/css/modal'
import '@umstack/core/css/modal'
import type {
  ModalSize,
  ModalRadius,
  ModalPlacement,
  ModalBackdrop,
  ModalScrollBehavior,
  Shadow,
} from '@umstack/core'
import { useEffect, useRef, type Ref, type ReactNode } from 'react'

export interface ModalProps {
  'aria-label'?: string
  'aria-labelledby'?: string
  'aria-describedby'?: string
  open?: boolean
  size?: ModalSize
  radius?: ModalRadius
  placement?: ModalPlacement
  shadow?: Shadow
  backdrop?: ModalBackdrop
  scrollBehavior?: ModalScrollBehavior
  noDismiss?: boolean
  noKeyboardDismiss?: boolean
  hideCloseButton?: boolean
  disableAnimation?: boolean
  className?: string
  children?: ReactNode
  ref?: Ref<HTMLElement>
  onOpenChange?: (open: boolean) => void
}

export function Modal({
  'aria-label': ariaLabel,
  'aria-labelledby': ariaLabelledby,
  'aria-describedby': ariaDescribedby,
  open,
  size,
  radius,
  placement,
  shadow,
  backdrop,
  scrollBehavior,
  noDismiss,
  noKeyboardDismiss,
  hideCloseButton,
  disableAnimation,
  className,
  children,
  ref,
  onOpenChange,
}: ModalProps) {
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
    <um-modal
      aria-label={ariaLabel}
      aria-labelledby={ariaLabelledby}
      aria-describedby={ariaDescribedby}
      ref={setRef}
      open={open || undefined}
      size={size}
      radius={radius}
      placement={placement}
      shadow={shadow}
      backdrop={backdrop}
      scroll-behavior={scrollBehavior}
      no-dismiss={noDismiss || undefined}
      no-keyboard-dismiss={noKeyboardDismiss || undefined}
      hide-close-button={hideCloseButton || undefined}
      disable-animation={disableAnimation || undefined}
      className={className}
    >
      {children}
    </um-modal>
  )
}

export interface ModalHeaderProps {
  className?: string
  children?: ReactNode
  ref?: Ref<HTMLElement>
}

export function ModalHeader({ className, children, ref }: ModalHeaderProps) {
  return (
    <um-modal-header ref={ref} className={className}>
      {children}
    </um-modal-header>
  )
}

export interface ModalBodyProps {
  className?: string
  children?: ReactNode
  ref?: Ref<HTMLElement>
}

export function ModalBody({ className, children, ref }: ModalBodyProps) {
  return (
    <um-modal-body ref={ref} className={className}>
      {children}
    </um-modal-body>
  )
}

export interface ModalFooterProps {
  className?: string
  children?: ReactNode
  ref?: Ref<HTMLElement>
}

export function ModalFooter({ className, children, ref }: ModalFooterProps) {
  return (
    <um-modal-footer ref={ref} className={className}>
      {children}
    </um-modal-footer>
  )
}
