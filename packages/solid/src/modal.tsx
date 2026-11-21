import '@umstack/core/css/modal'
import { cls } from '@umstack/core'
import type { ModalBackdrop, ModalPlacement, ModalRadius, ModalScrollBehavior, ModalSize, Shadow } from '@umstack/core'
import { splitProps } from 'solid-js'
import type { JSX, ParentProps } from 'solid-js'
import { bindDialog, DialogCloseButton, dialogPropKeys } from './dialog.js'
import type { DialogProps } from './dialog.js'

export interface ModalProps extends DialogProps {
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
}

export interface ModalHeaderProps extends ParentProps {
  id?: string
  class?: string
  ref?: (el: HTMLElement) => void
}

export type ModalBodyProps = ModalHeaderProps
export type ModalFooterProps = ModalHeaderProps

declare module 'solid-js' {
  namespace JSX {
    interface IntrinsicElements {
      'um-modal': JSX.HTMLAttributes<HTMLElement> & {
        open?: boolean | string
        size?: string
        radius?: string
        placement?: string
        shadow?: string
        backdrop?: string
        'scroll-behavior'?: string
        'no-dismiss'?: boolean | string
        'no-keyboard-dismiss'?: boolean | string
        'hide-close-button'?: boolean | string
        'disable-animation'?: boolean | string
      }
      'um-modal-header': JSX.HTMLAttributes<HTMLElement>
      'um-modal-body': JSX.HTMLAttributes<HTMLElement>
      'um-modal-footer': JSX.HTMLAttributes<HTMLElement>
    }
  }
}

export function Modal(props: ModalProps) {
  const [local, rest] = splitProps(props, [
    ...dialogPropKeys, 'size', 'radius', 'placement', 'shadow', 'backdrop', 'scrollBehavior',
    'noDismiss', 'noKeyboardDismiss', 'hideCloseButton', 'disableAnimation',
  ])
  const dialogRef = bindDialog(local, 'modal', () => ({
    dismissable: !local.noDismiss,
    keyboardDismissDisabled: local.noKeyboardDismiss,
  }))

  return (
    <dialog
      id={local.id}
      ref={dialogRef}
      class={cls('modal', local.class)}
      data-size={local.size ?? 'md'}
      data-radius={local.radius ?? 'lg'}
      data-placement={local.placement ?? 'auto'}
      data-shadow={local.shadow ?? 'lg'}
      data-backdrop={local.backdrop ?? 'opaque'}
      data-scroll-behavior={local.scrollBehavior ?? 'normal'}
      data-dismissable={local.noDismiss ? undefined : ''}
      data-has-close-button={local.hideCloseButton ? undefined : 'true'}
      data-disable-animation={local.disableAnimation ? '' : undefined}
      {...rest}
    >
      <DialogCloseButton class="modal-close-btn" hidden={local.hideCloseButton} />
      {local.children}
    </dialog>
  )
}

const MODAL_SLOT_KEYS = ['id', 'ref', 'class', 'children'] as const

export function ModalHeader(props: ModalHeaderProps) {
  const [local, rest] = splitProps(props, MODAL_SLOT_KEYS)
  return <header id={local.id} ref={local.ref} class={cls('modal-header', local.class)} {...rest}>{local.children}</header>
}

export function ModalBody(props: ModalBodyProps) {
  const [local, rest] = splitProps(props, MODAL_SLOT_KEYS)
  return <div id={local.id} ref={local.ref} class={cls('modal-body', local.class)} {...rest}>{local.children}</div>
}

export function ModalFooter(props: ModalFooterProps) {
  const [local, rest] = splitProps(props, MODAL_SLOT_KEYS)
  return <footer id={local.id} ref={local.ref} class={cls('modal-footer', local.class)} {...rest}>{local.children}</footer>
}
