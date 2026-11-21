import '@umstack/core/css/alert-dialog'
import { cls } from '@umstack/core'
import { splitProps } from 'solid-js'
import type { ParentProps } from 'solid-js'
import type { AlertDialogSize, ModalPlacement, ModalBackdrop, SemanticColor } from '@umstack/core'
import { bindDialog, dialogPropKeys } from './dialog.js'
import type { DialogProps } from './dialog.js'

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface AlertDialogProps extends DialogProps {
  size?: AlertDialogSize
  placement?: ModalPlacement
  backdrop?: ModalBackdrop
  noDismiss?: boolean
  noKeyboardDismiss?: boolean
  disableAnimation?: boolean
}

export interface AlertDialogHeaderProps extends ParentProps {
  id?: string
  class?: string
  ref?: (el: HTMLElement) => void
}

export interface AlertDialogHeadingProps extends ParentProps {
  id?: string
  class?: string
  ref?: (el: HTMLElement) => void
}

export interface AlertDialogBodyProps extends ParentProps {
  id?: string
  class?: string
  ref?: (el: HTMLElement) => void
}

export interface AlertDialogFooterProps extends ParentProps {
  id?: string
  class?: string
  ref?: (el: HTMLElement) => void
}

export interface AlertDialogIconProps extends ParentProps {
  status?: SemanticColor
  class?: string
  ref?: (el: HTMLElement) => void
}

// ---------------------------------------------------------------------------
// Components
// ---------------------------------------------------------------------------

export function AlertDialog(props: AlertDialogProps) {
  const [local, rest] = splitProps(props, [
    ...dialogPropKeys, 'size', 'placement', 'backdrop', 'noDismiss', 'noKeyboardDismiss', 'disableAnimation',
  ])
  const dialogRef = bindDialog(local, 'alert-dialog', () => ({
    dismissable: !local.noDismiss,
    keyboardDismissDisabled: local.noKeyboardDismiss,
  }))

  return (
    <dialog
      id={local.id}
      ref={dialogRef}
      class={cls('alert-dialog', local.class)}
      role="alertdialog"
      data-size={local.size}
      data-placement={local.placement}
      data-backdrop={local.backdrop}
      data-disable-animation={local.disableAnimation ? '' : undefined}
      {...rest}
    >
      {local.children}
    </dialog>
  )
}

const ALERT_DIALOG_HEADER_LOCAL_KEYS = ['children', 'class', 'ref'] as const

export function AlertDialogHeader(props: AlertDialogHeaderProps) {
  const [local, rest] = splitProps(props, [...ALERT_DIALOG_HEADER_LOCAL_KEYS])

  return (
    <header ref={local.ref} class={cls('alert-dialog-header', local.class)} {...rest}>
      {local.children}
    </header>
  )
}

const ALERT_DIALOG_HEADING_LOCAL_KEYS = ['children', 'class', 'ref'] as const

export function AlertDialogHeading(props: AlertDialogHeadingProps) {
  const [local, rest] = splitProps(props, [...ALERT_DIALOG_HEADING_LOCAL_KEYS])

  return (
    <h2 ref={local.ref} class={cls('alert-dialog-heading', local.class)} {...rest}>
      {local.children}
    </h2>
  )
}

const ALERT_DIALOG_BODY_LOCAL_KEYS = ['children', 'class', 'ref'] as const

export function AlertDialogBody(props: AlertDialogBodyProps) {
  const [local, rest] = splitProps(props, [...ALERT_DIALOG_BODY_LOCAL_KEYS])

  return (
    <div ref={local.ref} class={cls('alert-dialog-body', local.class)} {...rest}>
      {local.children}
    </div>
  )
}

const ALERT_DIALOG_FOOTER_LOCAL_KEYS = ['children', 'class', 'ref'] as const

export function AlertDialogFooter(props: AlertDialogFooterProps) {
  const [local, rest] = splitProps(props, [...ALERT_DIALOG_FOOTER_LOCAL_KEYS])

  return (
    <footer ref={local.ref} class={cls('alert-dialog-footer', local.class)} {...rest}>
      {local.children}
    </footer>
  )
}

const ALERT_DIALOG_ICON_LOCAL_KEYS = ['children', 'class', 'ref', 'status'] as const

export function AlertDialogIcon(props: AlertDialogIconProps) {
  const [local, rest] = splitProps(props, [...ALERT_DIALOG_ICON_LOCAL_KEYS])

  return (
    <div ref={local.ref} class={cls('alert-dialog-icon', local.class)} data-status={local.status} aria-hidden="true" {...rest}>
      {local.children}
    </div>
  )
}
