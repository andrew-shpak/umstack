import { ref } from '@remix-run/component'
import type { Handle, MixValue, RemixNode } from '@remix-run/component'
import type {
  ModalBackdrop,
  ModalPlacement,
  ModalRadius,
  ModalScrollBehavior,
  ModalSize,
  Shadow,
} from '@umstack/core'
import '@umstack/core/modal'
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

  let currentOnOpenChange: ModalProps['onOpenChange']

  return ({
    open = false,
    onOpenChange,
    class: className,
    children,
    mix,
  }: ModalProps) => {
    currentOnOpenChange = onOpenChange

    return (
      <um-modal
        open={open ? '' : undefined}
        size={size}
        radius={radius}
        placement={placement}
        shadow={shadow}
        backdrop={backdrop}
        scroll-behavior={scrollBehavior}
        no-dismiss={!dismissable ? '' : undefined}
        no-keyboard-dismiss={keyboardDismissDisabled ? '' : undefined}
        hide-close-button={hideCloseButton ? '' : undefined}
        disable-animation={disableAnimation ? '' : undefined}
        class={className}
        mix={[
          ref((node: HTMLElement, signal: AbortSignal) => {
            node.addEventListener(
              'um-open-change',
              (e) => {
                currentOnOpenChange?.((e as CustomEvent).detail.open)
              },
              { signal },
            )
          }),
          ...(Array.isArray(mix) ? mix : mix ? [mix] : []),
        ]}
      >
        {children}
      </um-modal>
    )
  }
}

export function ModalHeader(handle: Handle, _setup: {} = {}) {
  return ({ id, class: className, children }: ModalSlotProps) => (
    <um-modal-header id={id} class={className}>
      {children}
    </um-modal-header>
  )
}

export function ModalBody(handle: Handle, _setup: {} = {}) {
  return ({ id, class: className, children }: ModalSlotProps) => (
    <um-modal-body id={id} class={className}>
      {children}
    </um-modal-body>
  )
}

export function ModalFooter(handle: Handle, _setup: {} = {}) {
  return ({ class: className, children }: Omit<ModalSlotProps, 'id'>) => (
    <um-modal-footer class={className}>
      {children}
    </um-modal-footer>
  )
}
