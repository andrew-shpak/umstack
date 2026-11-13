import '@umstack/core/css/alert-dialog'
import { cls } from '@umstack/core'
import { splitProps, createEffect, onCleanup } from 'solid-js'
import type { ParentProps } from 'solid-js'
import type { AlertDialogSize, ModalPlacement, ModalBackdrop, SemanticColor } from '@umstack/core'

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface AlertDialogProps extends ParentProps {
  'aria-label'?: string
  'aria-labelledby'?: string
  'aria-describedby'?: string
  open?: boolean
  size?: AlertDialogSize
  placement?: ModalPlacement
  backdrop?: ModalBackdrop
  noDismiss?: boolean
  noKeyboardDismiss?: boolean
  disableAnimation?: boolean
  class?: string
  ref?: (el: HTMLDialogElement) => void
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
// Components
// ---------------------------------------------------------------------------

const ALERT_DIALOG_LOCAL_KEYS = [
  'children', 'class', 'ref', 'open', 'size', 'placement',
  'backdrop', 'noDismiss', 'noKeyboardDismiss', 'disableAnimation', 'onOpenChange',
] as const

export function AlertDialog(props: AlertDialogProps) {
  const [local, rest] = splitProps(props, [...ALERT_DIALOG_LOCAL_KEYS])
  let el!: HTMLDialogElement

  createEffect(() => {
    if (!el) return
    if (local.open) {
      if (!el.open) {
        el.showModal()
      }
    } else {
      if (el.open) {
        el.close()
      }
    }
  })

  createEffect(() => {
    if (!el) return

    const handleCancel = (e: Event) => {
      e.preventDefault()
      if (!local.noKeyboardDismiss) {
        local.onOpenChange?.(false)
      }
    }

    const handleClick = (e: MouseEvent) => {
      if (local.noDismiss) return
      if (e.target === el) {
        local.onOpenChange?.(false)
      }
    }

    el.addEventListener('cancel', handleCancel)
    el.addEventListener('click', handleClick)

    onCleanup(() => {
      el.removeEventListener('cancel', handleCancel)
      el.removeEventListener('click', handleClick)
    })
  })

  return (
    <dialog
      ref={(node: HTMLDialogElement) => {
        el = node
        local.ref?.(node)
      }}
      class={cls('alert-dialog', local.class)}
      role="alertdialog"
      data-size={local.size}
      data-placement={local.placement}
      data-backdrop={local.backdrop}
      {...(local.disableAnimation ? { 'data-disable-animation': '' } : {})}
      {...rest}
    >
      {local.children}
    </dialog>
  )
}

const ALERT_DIALOG_HEADER_LOCAL_KEYS = ['children', 'class', 'ref'] as const

export function AlertDialogHeader(props: AlertDialogHeaderProps) {
  const [local, rest] = splitProps(props, [...ALERT_DIALOG_HEADER_LOCAL_KEYS])

  return (
    <header ref={local.ref} class={cls('alert-dialog-header', local.class)} {...rest}>
      {local.children}
    </header>
  )
}

const ALERT_DIALOG_HEADING_LOCAL_KEYS = ['children', 'class', 'ref'] as const

export function AlertDialogHeading(props: AlertDialogHeadingProps) {
  const [local, rest] = splitProps(props, [...ALERT_DIALOG_HEADING_LOCAL_KEYS])

  return (
    <h2 ref={local.ref} class={cls('alert-dialog-heading', local.class)} {...rest}>
      {local.children}
    </h2>
  )
}

const ALERT_DIALOG_BODY_LOCAL_KEYS = ['children', 'class', 'ref'] as const

export function AlertDialogBody(props: AlertDialogBodyProps) {
  const [local, rest] = splitProps(props, [...ALERT_DIALOG_BODY_LOCAL_KEYS])

  return (
    <div ref={local.ref} class={cls('alert-dialog-body', local.class)} {...rest}>
      {local.children}
    </div>
  )
}

const ALERT_DIALOG_FOOTER_LOCAL_KEYS = ['children', 'class', 'ref'] as const

export function AlertDialogFooter(props: AlertDialogFooterProps) {
  const [local, rest] = splitProps(props, [...ALERT_DIALOG_FOOTER_LOCAL_KEYS])

  return (
    <footer ref={local.ref} class={cls('alert-dialog-footer', local.class)} {...rest}>
      {local.children}
    </footer>
  )
}

const ALERT_DIALOG_ICON_LOCAL_KEYS = ['children', 'class', 'ref', 'status'] as const

export function AlertDialogIcon(props: AlertDialogIconProps) {
  const [local, rest] = splitProps(props, [...ALERT_DIALOG_ICON_LOCAL_KEYS])

  return (
    <div ref={local.ref} class={cls('alert-dialog-icon', local.class)} data-status={local.status} aria-hidden="true" {...rest}>
      {local.children}
    </div>
  )
}
