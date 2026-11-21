import '@umstack/core/css/alert-dialog'
import { cls } from '@umstack/core'
import { omit } from 'solid-js'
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
  const rest = omit(props,
    ...dialogPropKeys, 'size', 'placement', 'backdrop', 'noDismiss', 'noKeyboardDismiss', 'disableAnimation'
  )
  const dialogRef = bindDialog(props, 'alert-dialog', () => ({
    dismissable: !props.noDismiss,
    keyboardDismissDisabled: props.noKeyboardDismiss,
  }))

  return (
    <dialog
      id={props.id}
      ref={dialogRef}
      class={cls('alert-dialog', props.class)}
      role="alertdialog"
      data-size={props.size}
      data-placement={props.placement}
      data-backdrop={props.backdrop}
      data-disable-animation={props.disableAnimation ? '' : undefined}
      {...rest}
    >
      {props.children}
    </dialog>
  )
}

const ALERT_DIALOG_HEADER_LOCAL_KEYS = ['children', 'class', 'ref'] as const

export function AlertDialogHeader(props: AlertDialogHeaderProps) {
  const rest = omit(props, ...ALERT_DIALOG_HEADER_LOCAL_KEYS)

  return (
    <header ref={props.ref} class={cls('alert-dialog-header', props.class)} {...rest}>
      {props.children}
    </header>
  )
}

const ALERT_DIALOG_HEADING_LOCAL_KEYS = ['children', 'class', 'ref'] as const

export function AlertDialogHeading(props: AlertDialogHeadingProps) {
  const rest = omit(props, ...ALERT_DIALOG_HEADING_LOCAL_KEYS)

  return (
    <h2 ref={props.ref} class={cls('alert-dialog-heading', props.class)} {...rest}>
      {props.children}
    </h2>
  )
}

const ALERT_DIALOG_BODY_LOCAL_KEYS = ['children', 'class', 'ref'] as const

export function AlertDialogBody(props: AlertDialogBodyProps) {
  const rest = omit(props, ...ALERT_DIALOG_BODY_LOCAL_KEYS)

  return (
    <div ref={props.ref} class={cls('alert-dialog-body', props.class)} {...rest}>
      {props.children}
    </div>
  )
}

const ALERT_DIALOG_FOOTER_LOCAL_KEYS = ['children', 'class', 'ref'] as const

export function AlertDialogFooter(props: AlertDialogFooterProps) {
  const rest = omit(props, ...ALERT_DIALOG_FOOTER_LOCAL_KEYS)

  return (
    <footer ref={props.ref} class={cls('alert-dialog-footer', props.class)} {...rest}>
      {props.children}
    </footer>
  )
}

const ALERT_DIALOG_ICON_LOCAL_KEYS = ['children', 'class', 'ref', 'status'] as const

export function AlertDialogIcon(props: AlertDialogIconProps) {
  const rest = omit(props, ...ALERT_DIALOG_ICON_LOCAL_KEYS)

  return (
    <div ref={props.ref} class={cls('alert-dialog-icon', props.class)} data-status={props.status} aria-hidden="true" {...rest}>
      {props.children}
    </div>
  )
}
