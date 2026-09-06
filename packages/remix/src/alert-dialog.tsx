import type { Handle, RemixNode } from '@remix-run/component'
import { cls } from '@umstack/core'
import type { AlertDialogSize, ModalPlacement, ModalBackdrop, SemanticColor } from '@umstack/core'
import { createDialogBinding } from './dialog.js'
import type { DialogProps } from './dialog.js'
import '@umstack/core/css/alert-dialog'

export interface AlertDialogSetup {
  size?: AlertDialogSize
  placement?: ModalPlacement
  backdrop?: ModalBackdrop
  dismissable?: boolean
  keyboardDismissDisabled?: boolean
  disableAnimation?: boolean
}

export interface AlertDialogProps extends DialogProps, AlertDialogSetup {}

export interface AlertDialogSlotProps {
  id?: string
  class?: string
  children?: RemixNode
}

export interface AlertDialogIconSetup {
  status?: SemanticColor
}

export interface AlertDialogIconProps {
  class?: string
  children?: RemixNode
}

export function AlertDialog(handle: Handle, setup: AlertDialogSetup = {}) {
  const binding = createDialogBinding(handle, 'alert-dialog')
  return (props: AlertDialogProps) => {
    const { size = 'sm', placement = 'center', backdrop = 'opaque', dismissable = false,
      keyboardDismissDisabled = true, disableAnimation = false } = { ...setup, ...props }
    binding.update(props, { dismissable, keyboardDismissDisabled })
    return (
      <dialog id={props.id} class={cls('alert-dialog', props.class)} role="alertdialog" aria-modal="true"
        data-size={size} data-placement={placement} data-backdrop={backdrop} {...(disableAnimation ? { 'data-disable-animation': '' } : {})}
        mix={[binding.mix, ...(Array.isArray(props.mix) ? props.mix : props.mix ? [props.mix] : [])]}>
        {props.children}
      </dialog>
    )
  }
}

export function AlertDialogHeader(handle: Handle, _setup: {} = {}) {
  return ({ class: className, children }: Omit<AlertDialogSlotProps, 'id'>) => (
    <header class={cls('alert-dialog-header', className)}>
      {children}
    </header>
  )
}

export function AlertDialogHeading(handle: Handle, _setup: {} = {}) {
  return ({ id, class: className, children }: AlertDialogSlotProps) => (
    <h2 id={id} class={cls('alert-dialog-heading', className)}>
      {children}
    </h2>
  )
}

export function AlertDialogBody(handle: Handle, _setup: {} = {}) {
  return ({ id, class: className, children }: AlertDialogSlotProps) => (
    <div id={id} class={cls('alert-dialog-body', className)}>
      {children}
    </div>
  )
}

export function AlertDialogFooter(handle: Handle, _setup: {} = {}) {
  return ({ class: className, children }: Omit<AlertDialogSlotProps, 'id'>) => (
    <footer class={cls('alert-dialog-footer', className)}>
      {children}
    </footer>
  )
}

export function AlertDialogIcon(handle: Handle, setup: AlertDialogIconSetup = {}) {
  let { status = 'default' } = setup

  return ({ class: className, children }: AlertDialogIconProps) => (
    <div
      class={cls('alert-dialog-icon', className)}
      data-status={status}
      aria-hidden="true"
    >
      {children}
    </div>
  )
}
