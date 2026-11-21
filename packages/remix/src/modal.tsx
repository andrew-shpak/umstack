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

export function Modal(handle: Handle<ModalProps & { setup?: ModalSetup }>) {
  const setup = handle.props.setup ?? {}

  const binding = createDialogBinding(handle, 'modal')
  return () => {
    const props = handle.props

    const { size = 'md', radius = 'lg', placement = 'auto', shadow = 'lg', backdrop = 'opaque', scrollBehavior = 'normal',
      dismissable = true, keyboardDismissDisabled = false, hideCloseButton = false, disableAnimation = false } = { ...setup, ...props }
    binding.update(props, { dismissable, keyboardDismissDisabled })
    return (
      <dialog id={props.id} class={cls('modal', props.class)} role="dialog" aria-modal="true"
        aria-label={props['aria-label']} aria-labelledby={props['aria-labelledby']} aria-describedby={props['aria-describedby']}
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

export function ModalHeader(handle: Handle<ModalSlotProps & { setup?: {} }>) {
  const _setup = handle.props.setup ?? {}

  return () => {
    const { id, class: className, children } = handle.props
    return (
    <header id={id} class={cls('modal-header', className)}>
      {children}
    </header>
  )
  }
}

export function ModalBody(handle: Handle<ModalSlotProps & { setup?: {} }>) {
  const _setup = handle.props.setup ?? {}

  return () => {
    const { id, class: className, children } = handle.props
    return (
    <div id={id} class={cls('modal-body', className)}>
      {children}
    </div>
  )
  }
}

export function ModalFooter(handle: Handle<Omit<ModalSlotProps, 'id'> & { setup?: {} }>) {
  const _setup = handle.props.setup ?? {}

  return () => {
    const { class: className, children } = handle.props
    return (
    <footer class={cls('modal-footer', className)}>
      {children}
    </footer>
  )
  }
}
