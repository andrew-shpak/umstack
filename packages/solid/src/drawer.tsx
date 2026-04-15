import '@umstack/core/css/drawer'
import { splitProps, onMount, onCleanup } from 'solid-js'
import type { JSX, ParentProps } from 'solid-js'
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
  ref?: (el: HTMLElement) => void
  onOpenChange?: (open: boolean) => void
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
// JSX namespace augmentation
// ---------------------------------------------------------------------------

declare module 'solid-js' {
  namespace JSX {
    interface IntrinsicElements {
      'um-drawer': JSX.HTMLAttributes<HTMLElement> & {
        open?: boolean | string
        placement?: string
        size?: string
        'no-dismiss'?: boolean | string
        'hide-close-button'?: boolean | string
        'disable-animation'?: boolean | string
      }
      'um-drawer-header': JSX.HTMLAttributes<HTMLElement>
      'um-drawer-body': JSX.HTMLAttributes<HTMLElement>
      'um-drawer-footer': JSX.HTMLAttributes<HTMLElement>
    }
  }
}

// ---------------------------------------------------------------------------
// Components
// ---------------------------------------------------------------------------

const DRAWER_LOCAL_KEYS = [
  'children', 'class', 'ref', 'open', 'placement', 'size',
  'noDismiss', 'hideCloseButton', 'disableAnimation', 'onOpenChange',
] as const

export function Drawer(props: DrawerProps) {
  const [local, rest] = splitProps(props, [...DRAWER_LOCAL_KEYS])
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
    <um-drawer
      ref={(node: HTMLElement) => {
        el = node
        local.ref?.(node)
      }}
      class={local.class}
      open={local.open || undefined}
      placement={local.placement}
      size={local.size}
      no-dismiss={local.noDismiss || undefined}
      hide-close-button={local.hideCloseButton || undefined}
      disable-animation={local.disableAnimation || undefined}
      {...rest}
    >
      {local.children}
    </um-drawer>
  )
}

const DRAWER_HEADER_LOCAL_KEYS = ['children', 'class', 'ref'] as const

export function DrawerHeader(props: DrawerHeaderProps) {
  const [local, rest] = splitProps(props, [...DRAWER_HEADER_LOCAL_KEYS])

  return (
    <um-drawer-header ref={local.ref} class={local.class} {...rest}>
      {local.children}
    </um-drawer-header>
  )
}

const DRAWER_BODY_LOCAL_KEYS = ['children', 'class', 'ref'] as const

export function DrawerBody(props: DrawerBodyProps) {
  const [local, rest] = splitProps(props, [...DRAWER_BODY_LOCAL_KEYS])

  return (
    <um-drawer-body ref={local.ref} class={local.class} {...rest}>
      {local.children}
    </um-drawer-body>
  )
}

const DRAWER_FOOTER_LOCAL_KEYS = ['children', 'class', 'ref'] as const

export function DrawerFooter(props: DrawerFooterProps) {
  const [local, rest] = splitProps(props, [...DRAWER_FOOTER_LOCAL_KEYS])

  return (
    <um-drawer-footer ref={local.ref} class={local.class} {...rest}>
      {local.children}
    </um-drawer-footer>
  )
}
