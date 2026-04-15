import '@umstack/core/css/alert-dialog'
import { splitProps, onMount, onCleanup } from 'solid-js'
import type { JSX, ParentProps } from 'solid-js'
import type { AlertDialogSize, ModalPlacement, ModalBackdrop, SemanticColor } from '@umstack/core'

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface AlertDialogProps extends ParentProps {
  open?: boolean
  size?: AlertDialogSize
  placement?: ModalPlacement
  backdrop?: ModalBackdrop
  noDismiss?: boolean
  noKeyboardDismiss?: boolean
  disableAnimation?: boolean
  class?: string
  ref?: (el: HTMLElement) => void
  onOpenChange?: (open: boolean) => void
}

export interface AlertDialogHeaderProps extends ParentProps {
  class?: string
  ref?: (el: HTMLElement) => void
}

export interface AlertDialogHeadingProps extends ParentProps {
  class?: string
  ref?: (el: HTMLElement) => void
}

export interface AlertDialogBodyProps extends ParentProps {
  class?: string
  ref?: (el: HTMLElement) => void
}

export interface AlertDialogFooterProps extends ParentProps {
  class?: string
  ref?: (el: HTMLElement) => void
}

export interface AlertDialogIconProps extends ParentProps {
  status?: SemanticColor
  class?: string
  ref?: (el: HTMLElement) => void
}

// ---------------------------------------------------------------------------
// JSX namespace augmentation
// ---------------------------------------------------------------------------

declare module 'solid-js' {
  namespace JSX {
    interface IntrinsicElements {
      'um-alert-dialog': JSX.HTMLAttributes<HTMLElement> & {
        open?: boolean | string
        size?: string
        placement?: string
        backdrop?: string
        'no-dismiss'?: boolean | string
        'no-keyboard-dismiss'?: boolean | string
        'disable-animation'?: boolean | string
      }
      'um-alert-dialog-header': JSX.HTMLAttributes<HTMLElement>
      'um-alert-dialog-heading': JSX.HTMLAttributes<HTMLElement>
      'um-alert-dialog-body': JSX.HTMLAttributes<HTMLElement>
      'um-alert-dialog-footer': JSX.HTMLAttributes<HTMLElement>
      'um-alert-dialog-icon': JSX.HTMLAttributes<HTMLElement> & {
        status?: string
      }
    }
  }
}

// ---------------------------------------------------------------------------
// Components
// ---------------------------------------------------------------------------

const ALERT_DIALOG_LOCAL_KEYS = [
  'children', 'class', 'ref', 'open', 'size', 'placement',
  'backdrop', 'noDismiss', 'noKeyboardDismiss', 'disableAnimation', 'onOpenChange',
] as const

export function AlertDialog(props: AlertDialogProps) {
  const [local, rest] = splitProps(props, [...ALERT_DIALOG_LOCAL_KEYS])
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
    <um-alert-dialog
      ref={(node: HTMLElement) => {
        el = node
        local.ref?.(node)
      }}
      class={local.class}
      open={local.open || undefined}
      size={local.size}
      placement={local.placement}
      backdrop={local.backdrop}
      no-dismiss={local.noDismiss || undefined}
      no-keyboard-dismiss={local.noKeyboardDismiss || undefined}
      disable-animation={local.disableAnimation || undefined}
      {...rest}
    >
      {local.children}
    </um-alert-dialog>
  )
}

const ALERT_DIALOG_HEADER_LOCAL_KEYS = ['children', 'class', 'ref'] as const

export function AlertDialogHeader(props: AlertDialogHeaderProps) {
  const [local, rest] = splitProps(props, [...ALERT_DIALOG_HEADER_LOCAL_KEYS])

  return (
    <um-alert-dialog-header ref={local.ref} class={local.class} {...rest}>
      {local.children}
    </um-alert-dialog-header>
  )
}

const ALERT_DIALOG_HEADING_LOCAL_KEYS = ['children', 'class', 'ref'] as const

export function AlertDialogHeading(props: AlertDialogHeadingProps) {
  const [local, rest] = splitProps(props, [...ALERT_DIALOG_HEADING_LOCAL_KEYS])

  return (
    <um-alert-dialog-heading ref={local.ref} class={local.class} {...rest}>
      {local.children}
    </um-alert-dialog-heading>
  )
}

const ALERT_DIALOG_BODY_LOCAL_KEYS = ['children', 'class', 'ref'] as const

export function AlertDialogBody(props: AlertDialogBodyProps) {
  const [local, rest] = splitProps(props, [...ALERT_DIALOG_BODY_LOCAL_KEYS])

  return (
    <um-alert-dialog-body ref={local.ref} class={local.class} {...rest}>
      {local.children}
    </um-alert-dialog-body>
  )
}

const ALERT_DIALOG_FOOTER_LOCAL_KEYS = ['children', 'class', 'ref'] as const

export function AlertDialogFooter(props: AlertDialogFooterProps) {
  const [local, rest] = splitProps(props, [...ALERT_DIALOG_FOOTER_LOCAL_KEYS])

  return (
    <um-alert-dialog-footer ref={local.ref} class={local.class} {...rest}>
      {local.children}
    </um-alert-dialog-footer>
  )
}

const ALERT_DIALOG_ICON_LOCAL_KEYS = ['children', 'class', 'ref', 'status'] as const

export function AlertDialogIcon(props: AlertDialogIconProps) {
  const [local, rest] = splitProps(props, [...ALERT_DIALOG_ICON_LOCAL_KEYS])

  return (
    <um-alert-dialog-icon ref={local.ref} class={local.class} status={local.status} {...rest}>
      {local.children}
    </um-alert-dialog-icon>
  )
}
