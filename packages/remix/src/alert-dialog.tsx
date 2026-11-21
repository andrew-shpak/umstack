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

export function AlertDialog(handle: Handle<AlertDialogProps & { setup?: AlertDialogSetup }>) {
  const setup = handle.props.setup ?? {}

  const binding = createDialogBinding(handle, 'alert-dialog')
  return () => {
    const props = handle.props

    const { size = 'sm', placement = 'center', backdrop = 'opaque', dismissable = false,
      keyboardDismissDisabled = true, disableAnimation = false } = { ...setup, ...props }
    binding.update(props, { dismissable, keyboardDismissDisabled })
    return (
      <dialog id={props.id} class={cls('alert-dialog', props.class)} role="alertdialog" aria-modal="true"
        aria-label={props['aria-label']} aria-labelledby={props['aria-labelledby']} aria-describedby={props['aria-describedby']}
        data-size={size} data-placement={placement} data-backdrop={backdrop} {...(disableAnimation ? { 'data-disable-animation': '' } : {})}
        mix={[binding.mix, ...(Array.isArray(props.mix) ? props.mix : props.mix ? [props.mix] : [])]}>
        {props.children}
      </dialog>
    )
  }
}

export function AlertDialogHeader(handle: Handle<Omit<AlertDialogSlotProps, 'id'> & { setup?: {} }>) {
  const _setup = handle.props.setup ?? {}

  return () => {
    const { class: className, children } = handle.props
    return (
    <header class={cls('alert-dialog-header', className)}>
      {children}
    </header>
  )
  }
}

export function AlertDialogHeading(handle: Handle<AlertDialogSlotProps & { setup?: {} }>) {
  const _setup = handle.props.setup ?? {}

  return () => {
    const { id, class: className, children } = handle.props
    return (
    <h2 id={id} class={cls('alert-dialog-heading', className)}>
      {children}
    </h2>
  )
  }
}

export function AlertDialogBody(handle: Handle<AlertDialogSlotProps & { setup?: {} }>) {
  const _setup = handle.props.setup ?? {}

  return () => {
    const { id, class: className, children } = handle.props
    return (
    <div id={id} class={cls('alert-dialog-body', className)}>
      {children}
    </div>
  )
  }
}

export function AlertDialogFooter(handle: Handle<Omit<AlertDialogSlotProps, 'id'> & { setup?: {} }>) {
  const _setup = handle.props.setup ?? {}

  return () => {
    const { class: className, children } = handle.props
    return (
    <footer class={cls('alert-dialog-footer', className)}>
      {children}
    </footer>
  )
  }
}

export function AlertDialogIcon(handle: Handle<AlertDialogIconProps & { setup?: AlertDialogIconSetup }>) {
  const setup = handle.props.setup ?? {}

  let { status = 'default' } = setup

  return () => {
    const { class: className, children } = handle.props
    return (
    <div
      class={cls('alert-dialog-icon', className)}
      data-status={status}
      aria-hidden="true"
    >
      {children}
    </div>
  )
  }
}
