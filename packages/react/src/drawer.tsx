import '@umstack/core/css/drawer'
import { cls, xIcon, type DialogCloseDetails } from '@umstack/core'
import type { DrawerSize, DrawerPlacement } from '@umstack/core'
import type { Ref, ReactNode } from 'react'
import { useDialog, type DialogProps } from './dialog.js'

export interface DrawerProps extends DialogProps {
  placement?: DrawerPlacement
  size?: DrawerSize
  noDismiss?: boolean
  hideCloseButton?: boolean
  ref?: Ref<HTMLDialogElement>
  /** Called when the drawer requests to close. */
  onClose?: () => void
  onAfterClose?: (details: DialogCloseDetails) => void
}

export function Drawer({
  placement = 'right',
  size = 'md',
  noDismiss,
  hideCloseButton,
  ref,
  onOpenChange,
  onClose,
  onAfterClose,
  ...props
}: DrawerProps) {
  const dismissable = props.dismissable ?? !noDismiss
  const setRef = useDialog('drawer', {
    ...props,
    onOpenChange: (open, details) => {
      onOpenChange?.(open, details)
      onClose?.()
    },
  }, {
    dismissable,
    keyboardDismissDisabled: props.keyboardDismissDisabled ?? !dismissable,
  }, ref, onAfterClose)

  return (
    <dialog
      id={props.id}
      aria-label={props['aria-label']}
      aria-labelledby={props['aria-labelledby']}
      aria-describedby={props['aria-describedby']}
      aria-modal="true"
      ref={setRef}
      className={cls('drawer', props.className)}
      data-placement={placement}
      data-size={size}
      data-disable-animation={props.disableAnimation ? '' : undefined}
    >
      <button type="button" className="drawer-close" aria-label="Close" data-dialog-close="" hidden={hideCloseButton}>
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d={xIcon} />
        </svg>
      </button>
      {props.children}
    </dialog>
  )
}

export interface DrawerHeaderProps {
  id?: string
  className?: string
  children?: ReactNode
  ref?: Ref<HTMLElement>
}

export function DrawerHeader({ id, className, children, ref }: DrawerHeaderProps) {
  return (
    <header id={id} ref={ref} className={cls('drawer-header', className)}>
      {children}
    </header>
  )
}

export interface DrawerBodyProps {
  id?: string
  className?: string
  children?: ReactNode
  ref?: Ref<HTMLDivElement>
}

export function DrawerBody({ id, className, children, ref }: DrawerBodyProps) {
  return (
    <div id={id} ref={ref} className={cls('drawer-body', className)}>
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
