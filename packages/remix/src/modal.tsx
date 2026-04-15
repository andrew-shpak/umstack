import { on, ref } from '@remix-run/component'
import type { Handle, MixValue, RemixNode } from '@remix-run/component'
import { cls, xIcon } from '@umstack/core'
import type {
  ModalBackdrop,
  ModalPlacement,
  ModalRadius,
  ModalScrollBehavior,
  ModalSize,
  Shadow,
} from '@umstack/core'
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

export interface ModalProps {
  open?: boolean
  onOpenChange?: (open: boolean) => void
  class?: string
  children?: RemixNode
  mix?: MixValue<HTMLElement>
}

export interface ModalSlotProps {
  id?: string
  class?: string
  children?: RemixNode
}

export function Modal(handle: Handle, setup: ModalSetup = {}) {
  let {
    size = 'md',
    radius = 'lg',
    placement = 'auto',
    shadow = 'lg',
    backdrop = 'opaque',
    scrollBehavior = 'normal',
    dismissable = true,
    keyboardDismissDisabled = false,
    hideCloseButton = false,
    disableAnimation = false,
  } = setup

  let dialogEl: HTMLDialogElement | undefined
  let currentOnOpenChange: ModalProps['onOpenChange']

  function close() {
    dialogEl?.close()
  }

  return ({
    open = false,
    onOpenChange,
    class: className,
    children,
    mix,
  }: ModalProps) => {
    currentOnOpenChange = onOpenChange

    return (
      <dialog
        class={cls('modal', className)}
        data-size={size}
        data-radius={radius}
        data-placement={placement}
        data-shadow={shadow}
        data-backdrop={backdrop}
        data-scroll-behavior={scrollBehavior}
        {...(disableAnimation ? { 'data-disable-animation': '' } : {})}
        data-has-close-button={!hideCloseButton ? 'true' : undefined}
        mix={[
          ref((node: HTMLDialogElement, signal: AbortSignal) => {
            dialogEl = node

            // Sync open state
            if (open && !node.open) {
              node.showModal()
            } else if (!open && node.open) {
              node.close()
            }

            // Handle native close (Escape or dialog.close())
            node.addEventListener(
              'close',
              () => {
                currentOnOpenChange?.(false)
              },
              { signal },
            )

            // Handle backdrop click for dismissable modals
            if (dismissable) {
              node.addEventListener(
                'click',
                (e) => {
                  if (e.target === node) {
                    node.close()
                  }
                },
                { signal },
              )
            }

            // Handle Escape key when keyboard dismiss is disabled
            if (keyboardDismissDisabled) {
              node.addEventListener(
                'cancel',
                (e) => {
                  e.preventDefault()
                },
                { signal },
              )
            }

            signal.addEventListener('abort', () => {
              dialogEl = undefined
            })
          }),
          ...(Array.isArray(mix) ? mix : mix ? [mix] : []),
        ]}
      >
        {!hideCloseButton && (
          <button
            class="modal-close-btn"
            type="button"
            aria-label="Close"
            mix={[on('click', close)]}
          >
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d={xIcon} />
            </svg>
          </button>
        )}
        {children}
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
