import { on, ref } from '@remix-run/component'
// Note: `on('cancel')` is not in Remix 3's ElementEventMap for <dialog>,
// so dialog-specific events use addEventListener via ref instead.
import type { Handle, RemixNode } from '@remix-run/component'
import type {
  ModalBackdrop,
  ModalPlacement,
  ModalRadius,
  ModalScrollBehavior,
  ModalSize,
  Shadow,
} from '../types'
import './modal.css'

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
}

export interface ModalSlotProps {
  id?: string
  class?: string
  children?: RemixNode
}

interface ModalContext {
  headerId: string
  bodyId: string
}

function cls(...parts: (string | undefined | null | false)[]) {
  return parts.filter(Boolean).join(' ')
}

function CloseIcon(handle: Handle, _setup: {} = {}) {
  return () => (
    <svg
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      stroke-linecap="round"
      stroke-linejoin="round"
      stroke-width="2"
      viewBox="0 0 24 24"
    >
      <line x1="18" x2="6" y1="6" y2="18" />
      <line x1="6" x2="18" y1="6" y2="18" />
    </svg>
  )
}

export function Modal(handle: Handle<ModalContext>, setup: ModalSetup = {}) {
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
  let prevOpen: boolean | undefined
  let currentOnOpenChange: ModalProps['onOpenChange']
  const headerId = `${handle.id}-header`
  const bodyId = `${handle.id}-body`

  handle.context.set({ headerId, bodyId } satisfies ModalContext)

  return (props: ModalProps) => {
    const { open = false, onOpenChange, class: className, children } = props
    currentOnOpenChange = onOpenChange

    if (open !== prevOpen) {
      prevOpen = open
      handle.queueTask(() => {
        if (!dialogEl) return
        if (open && !dialogEl.open) dialogEl.showModal()
        if (!open && dialogEl.open) dialogEl.close()
      })
    }

    return (
      <dialog
        class={cls('modal', className)}
        role="dialog"
        aria-modal="true"
        aria-labelledby={headerId}
        aria-describedby={bodyId}
        data-size={size}
        data-radius={radius}
        data-placement={placement}
        data-shadow={shadow}
        data-backdrop={backdrop}
        data-scroll-behavior={scrollBehavior}
        data-has-close-button={hideCloseButton ? 'false' : 'true'}
        data-dismissable={dismissable ? 'true' : 'false'}
        {...(disableAnimation && { 'data-disable-animation': '' })}
        mix={[
          ref((node: HTMLDialogElement, signal: AbortSignal) => {
            dialogEl = node
            node.addEventListener('cancel', (e) => {
              e.preventDefault()
              if (!keyboardDismissDisabled) {
                currentOnOpenChange?.(false)
              }
            }, { signal })
            node.addEventListener('click', (e) => {
              if (e.target === dialogEl && dismissable) {
                currentOnOpenChange?.(false)
              }
            }, { signal })
            signal.addEventListener('abort', () => {
              dialogEl = undefined
            })
          }),
        ]}
      >
        {!hideCloseButton && (
          <button
            class="modal-close-btn"
            aria-label="Close"
            mix={[
              on('click', () => {
                onOpenChange?.(false)
              }),
            ]}
          >
            <CloseIcon />
          </button>
        )}
        {children}
      </dialog>
    )
  }
}

export function ModalHeader(handle: Handle, _setup: {} = {}) {
  const ctx = handle.context.get(Modal)
  const defaultId = ctx?.headerId

  return ({ id = defaultId, class: className, children }: ModalSlotProps) => (
    <header id={id} class={cls('modal-header', className)}>
      {children}
    </header>
  )
}

export function ModalBody(handle: Handle, _setup: {} = {}) {
  const ctx = handle.context.get(Modal)
  const defaultId = ctx?.bodyId

  return ({ id = defaultId, class: className, children }: ModalSlotProps) => (
    <div id={id} class={cls('modal-body', className)}>
      {children}
    </div>
  )
}

export function ModalFooter(handle: Handle, _setup: {} = {}) {
  return ({ class: className, children }: Omit<ModalSlotProps, 'id'>) => (
    <footer class={cls('modal-footer', className)}>{children}</footer>
  )
}
