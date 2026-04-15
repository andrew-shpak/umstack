import { ref } from '@remix-run/component'
import type { Handle, MixValue, RemixNode } from '@remix-run/component'
import { cls } from '@umstack/core'
import type { AlertDialogSize, ModalPlacement, ModalBackdrop, SemanticColor } from '@umstack/core'
import '@umstack/core/css/alert-dialog'

export interface AlertDialogSetup {
  size?: AlertDialogSize
  placement?: ModalPlacement
  backdrop?: ModalBackdrop
  dismissable?: boolean
  keyboardDismissDisabled?: boolean
  disableAnimation?: boolean
}

export interface AlertDialogProps {
  open?: boolean
  onOpenChange?: (open: boolean) => void
  class?: string
  children?: RemixNode
  mix?: MixValue<HTMLElement>
}

export interface AlertDialogSlotProps {
  id?: string
  class?: string
  children?: RemixNode
}

export interface AlertDialogIconSetup {
  status?: SemanticColor
}

export interface AlertDialogIconProps {
  class?: string
  children?: RemixNode
}

export function AlertDialog(handle: Handle, setup: AlertDialogSetup = {}) {
  let {
    size = 'sm',
    placement = 'center',
    backdrop = 'opaque',
    dismissable = false,
    keyboardDismissDisabled = true,
    disableAnimation = false,
  } = setup

  let dialogEl: HTMLDialogElement | undefined
  let currentOnOpenChange: AlertDialogProps['onOpenChange']

  return ({
    open = false,
    onOpenChange,
    class: className,
    children,
    mix,
  }: AlertDialogProps) => {
    currentOnOpenChange = onOpenChange

    return (
      <dialog
        class={cls('alert-dialog', className)}
        role="alertdialog"
        data-size={size}
        data-placement={placement}
        data-backdrop={backdrop}
        {...(disableAnimation ? { 'data-disable-animation': '' } : {})}
        mix={[
          ref((node: HTMLDialogElement, signal: AbortSignal) => {
            dialogEl = node

            // Sync open state
            if (open && !node.open) {
              node.showModal()
            } else if (!open && node.open) {
              node.close()
            }

            // Handle backdrop click
            if (dismissable) {
              node.addEventListener(
                'click',
                (e) => {
                  if (e.target === node) {
                    currentOnOpenChange?.(false)
                  }
                },
                { signal },
              )
            }

            // Handle Escape key
            node.addEventListener(
              'cancel',
              (e) => {
                e.preventDefault()
                if (!keyboardDismissDisabled) {
                  currentOnOpenChange?.(false)
                }
              },
              { signal },
            )

            signal.addEventListener('abort', () => {
              dialogEl = undefined
            })
          }),
          ...(Array.isArray(mix) ? mix : mix ? [mix] : []),
        ]}
      >
        {children}
      </dialog>
    )
  }
}

export function AlertDialogHeader(handle: Handle, _setup: {} = {}) {
  return ({ class: className, children }: Omit<AlertDialogSlotProps, 'id'>) => (
    <header class={cls('alert-dialog-header', className)}>
      {children}
    </header>
  )
}

export function AlertDialogHeading(handle: Handle, _setup: {} = {}) {
  return ({ id, class: className, children }: AlertDialogSlotProps) => (
    <h2 id={id} class={cls('alert-dialog-heading', className)}>
      {children}
    </h2>
  )
}

export function AlertDialogBody(handle: Handle, _setup: {} = {}) {
  return ({ id, class: className, children }: AlertDialogSlotProps) => (
    <div id={id} class={cls('alert-dialog-body', className)}>
      {children}
    </div>
  )
}

export function AlertDialogFooter(handle: Handle, _setup: {} = {}) {
  return ({ class: className, children }: Omit<AlertDialogSlotProps, 'id'>) => (
    <footer class={cls('alert-dialog-footer', className)}>
      {children}
    </footer>
  )
}

export function AlertDialogIcon(handle: Handle, setup: AlertDialogIconSetup = {}) {
  let { status = 'default' } = setup

  return ({ class: className, children }: AlertDialogIconProps) => (
    <div
      class={cls('alert-dialog-icon', className)}
      data-status={status}
      aria-hidden="true"
    >
      {children}
    </div>
  )
}
