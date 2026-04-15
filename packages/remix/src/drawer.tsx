import { on, ref } from '@remix-run/component'
import type { Handle, MixValue, RemixNode } from '@remix-run/component'
import { cls, xIcon } from '@umstack/core'
import type { DrawerSize, DrawerPlacement } from '@umstack/core'
import '@umstack/core/css/drawer'

export interface DrawerSetup {
  placement?: DrawerPlacement
  size?: DrawerSize
  dismissable?: boolean
  hideCloseButton?: boolean
  disableAnimation?: boolean
}

export interface DrawerProps {
  open?: boolean
  onOpenChange?: (open: boolean) => void
  onClose?: () => void
  class?: string
  children?: RemixNode
  mix?: MixValue<HTMLElement>
}

export interface DrawerSlotProps {
  id?: string
  class?: string
  children?: RemixNode
}

export function Drawer(handle: Handle, setup: DrawerSetup = {}) {
  let {
    placement = 'right',
    size = 'md',
    dismissable = true,
    hideCloseButton = false,
    disableAnimation = false,
  } = setup

  let dialogEl: HTMLDialogElement | undefined
  let currentOnOpenChange: DrawerProps['onOpenChange']
  let currentOnClose: DrawerProps['onClose']

  function close() {
    dialogEl?.close()
  }

  return ({
    open = false,
    onOpenChange,
    onClose,
    class: className,
    children,
    mix,
  }: DrawerProps) => {
    currentOnOpenChange = onOpenChange
    currentOnClose = onClose

    return (
      <dialog
        class={cls('drawer', className)}
        data-placement={placement}
        data-size={size}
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

            // Handle backdrop click for dismissable drawers
            if (dismissable) {
              node.addEventListener(
                'click',
                (e) => {
                  if (e.target === node) {
                    currentOnOpenChange?.(false)
                    currentOnClose?.()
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
                if (dismissable) {
                  currentOnOpenChange?.(false)
                  currentOnClose?.()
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
        {!hideCloseButton && (
          <button
            class="drawer-close"
            type="button"
            aria-label="Close"
            mix={[on('click', () => {
              currentOnOpenChange?.(false)
              currentOnClose?.()
            })]}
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

export function DrawerHeader(handle: Handle, _setup: {} = {}) {
  return ({ id, class: className, children }: DrawerSlotProps) => (
    <header id={id} class={cls('drawer-header', className)}>
      {children}
    </header>
  )
}

export function DrawerBody(handle: Handle, _setup: {} = {}) {
  return ({ id, class: className, children }: DrawerSlotProps) => (
    <div id={id} class={cls('drawer-body', className)}>
      {children}
    </div>
  )
}

export function DrawerFooter(handle: Handle, _setup: {} = {}) {
  return ({ class: className, children }: Omit<DrawerSlotProps, 'id'>) => (
    <footer class={cls('drawer-footer', className)}>
      {children}
    </footer>
  )
}
