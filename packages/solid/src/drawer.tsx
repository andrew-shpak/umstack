import '@umstack/core/css/drawer'
import { cls, xIcon } from '@umstack/core'
import { splitProps, createEffect, onCleanup } from 'solid-js'
import type { ParentProps } from 'solid-js'
import type { DrawerSize, DrawerPlacement } from '@umstack/core'

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface DrawerProps extends ParentProps {
  open?: boolean
  placement?: DrawerPlacement
  size?: DrawerSize
  noDismiss?: boolean
  hideCloseButton?: boolean
  disableAnimation?: boolean
  class?: string
  ref?: (el: HTMLDialogElement) => void
  onOpenChange?: (open: boolean) => void
  onClose?: () => void
}

export interface DrawerHeaderProps extends ParentProps {
  class?: string
  ref?: (el: HTMLElement) => void
}

export interface DrawerBodyProps extends ParentProps {
  class?: string
  ref?: (el: HTMLElement) => void
}

export interface DrawerFooterProps extends ParentProps {
  class?: string
  ref?: (el: HTMLElement) => void
}

// ---------------------------------------------------------------------------
// Components
// ---------------------------------------------------------------------------

const DRAWER_LOCAL_KEYS = [
  'children', 'class', 'ref', 'open', 'placement', 'size',
  'noDismiss', 'hideCloseButton', 'disableAnimation', 'onOpenChange', 'onClose',
] as const

export function Drawer(props: DrawerProps) {
  const [local, rest] = splitProps(props, [...DRAWER_LOCAL_KEYS])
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
      if (!local.noDismiss) {
        local.onOpenChange?.(false)
        local.onClose?.()
      }
    }

    const handleClick = (e: MouseEvent) => {
      if (local.noDismiss) return
      if (e.target === el) {
        local.onOpenChange?.(false)
        local.onClose?.()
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
      class={cls('drawer', local.class)}
      data-placement={local.placement}
      data-size={local.size}
      {...(local.disableAnimation ? { 'data-disable-animation': '' } : {})}
      {...rest}
    >
      {!local.hideCloseButton && (
        <button
          class="drawer-close"
          type="button"
          aria-label="Close"
          onClick={() => {
            local.onOpenChange?.(false)
            local.onClose?.()
          }}
        >
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d={xIcon} />
          </svg>
        </button>
      )}
      {local.children}
    </dialog>
  )
}

const DRAWER_HEADER_LOCAL_KEYS = ['children', 'class', 'ref'] as const

export function DrawerHeader(props: DrawerHeaderProps) {
  const [local, rest] = splitProps(props, [...DRAWER_HEADER_LOCAL_KEYS])

  return (
    <header ref={local.ref} class={cls('drawer-header', local.class)} {...rest}>
      {local.children}
    </header>
  )
}

const DRAWER_BODY_LOCAL_KEYS = ['children', 'class', 'ref'] as const

export function DrawerBody(props: DrawerBodyProps) {
  const [local, rest] = splitProps(props, [...DRAWER_BODY_LOCAL_KEYS])

  return (
    <div ref={local.ref} class={cls('drawer-body', local.class)} {...rest}>
      {local.children}
    </div>
  )
}

const DRAWER_FOOTER_LOCAL_KEYS = ['children', 'class', 'ref'] as const

export function DrawerFooter(props: DrawerFooterProps) {
  const [local, rest] = splitProps(props, [...DRAWER_FOOTER_LOCAL_KEYS])

  return (
    <footer ref={local.ref} class={cls('drawer-footer', local.class)} {...rest}>
      {local.children}
    </footer>
  )
}
