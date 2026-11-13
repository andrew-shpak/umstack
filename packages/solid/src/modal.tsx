import '@umstack/core/css/modal'
import { splitProps, onMount, onCleanup } from 'solid-js'
import type { JSX, ParentProps } from 'solid-js'
import type {
  ModalSize,
  ModalRadius,
  ModalPlacement,
  ModalBackdrop,
  ModalScrollBehavior,
  Shadow,
} from '@umstack/core'

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface ModalProps extends ParentProps {
  'aria-label'?: string
  'aria-labelledby'?: string
  'aria-describedby'?: string
  open?: boolean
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
  class?: string
  ref?: (el: HTMLElement) => void
  onOpenChange?: (open: boolean) => void
}

export interface ModalHeaderProps extends ParentProps {
  class?: string
  ref?: (el: HTMLElement) => void
}

export interface ModalBodyProps extends ParentProps {
  class?: string
  ref?: (el: HTMLElement) => void
}

export interface ModalFooterProps extends ParentProps {
  class?: string
  ref?: (el: HTMLElement) => void
}

// ---------------------------------------------------------------------------
// JSX namespace augmentation
// ---------------------------------------------------------------------------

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

// ---------------------------------------------------------------------------
// Components
// ---------------------------------------------------------------------------

const MODAL_LOCAL_KEYS = [
  'children', 'class', 'ref', 'open', 'size', 'radius', 'placement',
  'shadow', 'backdrop', 'scrollBehavior', 'noDismiss', 'noKeyboardDismiss',
  'hideCloseButton', 'disableAnimation', 'onOpenChange',
] as const

export function Modal(props: ModalProps) {
  const [local, rest] = splitProps(props, [...MODAL_LOCAL_KEYS])
  let el!: HTMLElement

  onMount(() => {
    const handleOpenChange = (e: Event) => {
      const detail = (e as CustomEvent).detail
      local.onOpenChange?.(detail.open)
    }

    el.addEventListener('um-open-change', handleOpenChange)

    onCleanup(() => {
      el.removeEventListener('um-open-change', handleOpenChange)
    })
  })

  return (
    <um-modal
      ref={(node: HTMLElement) => {
        el = node
        local.ref?.(node)
      }}
      class={local.class}
      open={local.open || undefined}
      size={local.size}
      radius={local.radius}
      placement={local.placement}
      shadow={local.shadow}
      backdrop={local.backdrop}
      scroll-behavior={local.scrollBehavior}
      no-dismiss={local.noDismiss || undefined}
      no-keyboard-dismiss={local.noKeyboardDismiss || undefined}
      hide-close-button={local.hideCloseButton || undefined}
      disable-animation={local.disableAnimation || undefined}
      {...rest}
    >
      {local.children}
    </um-modal>
  )
}

const MODAL_HEADER_LOCAL_KEYS = ['children', 'class', 'ref'] as const

export function ModalHeader(props: ModalHeaderProps) {
  const [local, rest] = splitProps(props, [...MODAL_HEADER_LOCAL_KEYS])

  return (
    <um-modal-header ref={local.ref} class={local.class} {...rest}>
      {local.children}
    </um-modal-header>
  )
}

const MODAL_BODY_LOCAL_KEYS = ['children', 'class', 'ref'] as const

export function ModalBody(props: ModalBodyProps) {
  const [local, rest] = splitProps(props, [...MODAL_BODY_LOCAL_KEYS])

  return (
    <um-modal-body ref={local.ref} class={local.class} {...rest}>
      {local.children}
    </um-modal-body>
  )
}

const MODAL_FOOTER_LOCAL_KEYS = ['children', 'class', 'ref'] as const

export function ModalFooter(props: ModalFooterProps) {
  const [local, rest] = splitProps(props, [...MODAL_FOOTER_LOCAL_KEYS])

  return (
    <um-modal-footer ref={local.ref} class={local.class} {...rest}>
      {local.children}
    </um-modal-footer>
  )
}
