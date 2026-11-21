import '@umstack/core/css/modal'
import { cls } from '@umstack/core'
import type { ModalBackdrop, ModalPlacement, ModalRadius, ModalScrollBehavior, ModalSize, Shadow } from '@umstack/core'
import { omit } from 'solid-js'
import type { ParentProps } from 'solid-js'
import type { JSX } from '@solidjs/web'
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

declare module '@solidjs/web' {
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
  const rest = omit(props,
    ...dialogPropKeys, 'size', 'radius', 'placement', 'shadow', 'backdrop', 'scrollBehavior',
    'noDismiss', 'noKeyboardDismiss', 'hideCloseButton', 'disableAnimation'
  )
  const dialogRef = bindDialog(props, 'modal', () => ({
    dismissable: !props.noDismiss,
    keyboardDismissDisabled: props.noKeyboardDismiss,
  }))

  return (
    <dialog
      id={props.id}
      ref={dialogRef}
      class={cls('modal', props.class)}
      data-size={props.size ?? 'md'}
      data-radius={props.radius ?? 'lg'}
      data-placement={props.placement ?? 'auto'}
      data-shadow={props.shadow ?? 'lg'}
      data-backdrop={props.backdrop ?? 'opaque'}
      data-scroll-behavior={props.scrollBehavior ?? 'normal'}
      data-dismissable={props.noDismiss ? undefined : ''}
      data-has-close-button={props.hideCloseButton ? undefined : 'true'}
      data-disable-animation={props.disableAnimation ? '' : undefined}
      {...rest}
    >
      <DialogCloseButton class="modal-close-btn" hidden={props.hideCloseButton} />
      {props.children}
    </dialog>
  )
}

const MODAL_SLOT_KEYS = ['id', 'ref', 'class', 'children'] as const

export function ModalHeader(props: ModalHeaderProps) {
  const rest = omit(props, ...MODAL_SLOT_KEYS)
  return <header id={props.id} ref={props.ref} class={cls('modal-header', props.class)} {...rest}>{props.children}</header>
}

export function ModalBody(props: ModalBodyProps) {
  const rest = omit(props, ...MODAL_SLOT_KEYS)
  return <div id={props.id} ref={props.ref} class={cls('modal-body', props.class)} {...rest}>{props.children}</div>
}

export function ModalFooter(props: ModalFooterProps) {
  const rest = omit(props, ...MODAL_SLOT_KEYS)
  return <footer id={props.id} ref={props.ref} class={cls('modal-footer', props.class)} {...rest}>{props.children}</footer>
}
