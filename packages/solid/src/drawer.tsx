import '@umstack/core/css/drawer'
import { cls } from '@umstack/core'
import { splitProps } from 'solid-js'
import type { ParentProps } from 'solid-js'
import type { DrawerSize, DrawerPlacement } from '@umstack/core'
import { bindDialog, DialogCloseButton, dialogPropKeys } from './dialog.js'
import type { DialogProps } from './dialog.js'

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface DrawerProps extends DialogProps {
  placement?: DrawerPlacement
  size?: DrawerSize
  noDismiss?: boolean
  hideCloseButton?: boolean
  disableAnimation?: boolean
  onClose?: () => void
}

export interface DrawerHeaderProps extends ParentProps {
  id?: string
  class?: string
  ref?: (el: HTMLElement) => void
}

export interface DrawerBodyProps extends ParentProps {
  id?: string
  class?: string
  ref?: (el: HTMLElement) => void
}

export interface DrawerFooterProps extends ParentProps {
  id?: string
  class?: string
  ref?: (el: HTMLElement) => void
}

// ---------------------------------------------------------------------------
// Components
// ---------------------------------------------------------------------------

export function Drawer(props: DrawerProps) {
  const [local, rest] = splitProps(props, [
    ...dialogPropKeys, 'placement', 'size', 'noDismiss', 'hideCloseButton', 'disableAnimation', 'onClose',
  ])
  const dialogRef = bindDialog(local, 'drawer', () => ({
    dismissable: !local.noDismiss,
    keyboardDismissDisabled: local.noDismiss,
  }), () => local.onClose?.())

  return (
    <dialog
      id={local.id}
      ref={dialogRef}
      class={cls('drawer', local.class)}
      data-placement={local.placement}
      data-size={local.size}
      data-disable-animation={local.disableAnimation ? '' : undefined}
      {...rest}
    >
      <DialogCloseButton class="drawer-close" hidden={local.hideCloseButton} />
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
