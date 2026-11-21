import type { Handle, RemixNode } from '@remix-run/component'
import { cls, xIcon } from '@umstack/core'
import type { DrawerSize, DrawerPlacement } from '@umstack/core'
import { createDialogBinding } from './dialog.js'
import type { DialogProps } from './dialog.js'
import '@umstack/core/css/drawer'

export interface DrawerSetup {
  placement?: DrawerPlacement
  size?: DrawerSize
  dismissable?: boolean
  keyboardDismissDisabled?: boolean
  hideCloseButton?: boolean
  disableAnimation?: boolean
}

export interface DrawerProps extends DialogProps, DrawerSetup {}

export interface DrawerSlotProps {
  id?: string
  class?: string
  children?: RemixNode
}

export function Drawer(handle: Handle<DrawerProps & { setup?: DrawerSetup }>) {
  const setup = handle.props.setup ?? {}

  const binding = createDialogBinding(handle, 'drawer')
  return () => {
    const props = handle.props

    const { placement = 'right', size = 'md', dismissable = true, keyboardDismissDisabled = !dismissable,
      hideCloseButton = false, disableAnimation = false } = { ...setup, ...props }
    binding.update(props, { dismissable, keyboardDismissDisabled })
    return (
      <dialog id={props.id} class={cls('drawer', props.class)} role="dialog" aria-modal="true" data-placement={placement} data-size={size}
        aria-label={props['aria-label']} aria-labelledby={props['aria-labelledby']} aria-describedby={props['aria-describedby']}
        {...(disableAnimation ? { 'data-disable-animation': '' } : {})}
        mix={[binding.mix, ...(Array.isArray(props.mix) ? props.mix : props.mix ? [props.mix] : [])]}>
        <button class="drawer-close" type="button" aria-label="Close" data-dialog-close="" hidden={hideCloseButton}>
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d={xIcon} /></svg>
        </button>
        {props.children}
      </dialog>
    )
  }
}

export function DrawerHeader(handle: Handle<DrawerSlotProps & { setup?: {} }>) {
  const _setup = handle.props.setup ?? {}

  return () => {
    const { id, class: className, children } = handle.props
    return (
    <header id={id} class={cls('drawer-header', className)}>
      {children}
    </header>
  )
  }
}

export function DrawerBody(handle: Handle<DrawerSlotProps & { setup?: {} }>) {
  const _setup = handle.props.setup ?? {}

  return () => {
    const { id, class: className, children } = handle.props
    return (
    <div id={id} class={cls('drawer-body', className)}>
      {children}
    </div>
  )
  }
}

export function DrawerFooter(handle: Handle<Omit<DrawerSlotProps, 'id'> & { setup?: {} }>) {
  const _setup = handle.props.setup ?? {}

  return () => {
    const { class: className, children } = handle.props
    return (
    <footer class={cls('drawer-footer', className)}>
      {children}
    </footer>
  )
  }
}
