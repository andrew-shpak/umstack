import type { Handle } from '@remix-run/component'
import { cls, xIcon } from '@umstack/core'
import type { ModalBackdrop, ModalPlacement, ModalRadius, ModalScrollBehavior, ModalSize, Shadow } from '@umstack/core'
import { createDialogBinding } from './dialog.js'
import type { DialogProps } from './dialog.js'
import type { RemixNode } from '@remix-run/component'
import '@umstack/core/css/modal'

export interface ModalSetup {
  size?: ModalSize
  radius?: ModalRadius
  placement?: ModalPlacement
  shadow?: Shadow
  backdrop?: ModalBackdrop
  scrollBehavior?: ModalScrollBehavior
  dismissable?: boolean
  keyboardDismissDisabled?: boolean
  hideCloseButton?: boolean
  disableAnimation?: boolean
}

export interface ModalProps extends DialogProps, ModalSetup {}

export interface ModalSlotProps {
  id?: string
  class?: string
  children?: RemixNode
}

export function Modal(handle: Handle, setup: ModalSetup = {}) {
  const binding = createDialogBinding(handle, 'modal')
  return (props: ModalProps) => {
    const { size = 'md', radius = 'lg', placement = 'auto', shadow = 'lg', backdrop = 'opaque', scrollBehavior = 'normal',
      dismissable = true, keyboardDismissDisabled = false, hideCloseButton = false, disableAnimation = false } = { ...setup, ...props }
    binding.update(props, { dismissable, keyboardDismissDisabled })
    return (
      <dialog id={props.id} class={cls('modal', props.class)} role="dialog" aria-modal="true"
        data-size={size} data-radius={radius} data-placement={placement} data-shadow={shadow} data-backdrop={backdrop} data-scroll-behavior={scrollBehavior}
        {...(disableAnimation ? { 'data-disable-animation': '' } : {})} {...(dismissable ? { 'data-dismissable': '' } : {})}
        data-has-close-button={!hideCloseButton ? 'true' : undefined}
        mix={[binding.mix, ...(Array.isArray(props.mix) ? props.mix : props.mix ? [props.mix] : [])]}>
        <button class="modal-close-btn" type="button" aria-label="Close" data-dialog-close="" hidden={hideCloseButton}>
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d={xIcon} /></svg>
        </button>
        {props.children}
      </dialog>
    )
  }
}

export function ModalHeader(handle: Handle, _setup: {} = {}) {
  return ({ id, class: className, children }: ModalSlotProps) => (
    <header id={id} class={cls('modal-header', className)}>
      {children}
    </header>
  )
}

export function ModalBody(handle: Handle, _setup: {} = {}) {
  return ({ id, class: className, children }: ModalSlotProps) => (
    <div id={id} class={cls('modal-body', className)}>
      {children}
    </div>
  )
}

export function ModalFooter(handle: Handle, _setup: {} = {}) {
  return ({ class: className, children }: Omit<ModalSlotProps, 'id'>) => (
    <footer class={cls('modal-footer', className)}>
      {children}
    </footer>
  )
}
