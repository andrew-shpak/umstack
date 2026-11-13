import { on } from '@remix-run/component'
import type { Handle, RemixNode } from '@remix-run/component'
import { cls } from '@umstack/core'
import type { NavbarMaxWidth } from '@umstack/core'
import '@umstack/core/css/navbar'

export interface NavbarSetup {
  maxWidth?: NavbarMaxWidth
  bordered?: boolean
  blurred?: boolean
  position?: 'static' | 'sticky'
}

export interface NavbarProps extends NavbarSetup {
  class?: string
  children?: RemixNode
}

export function Navbar(handle: Handle<NavbarProps & { setup?: NavbarSetup }>) {
  const setup = handle.props.setup ?? {}

  return () => {
    const props = handle.props

    const { maxWidth, bordered, blurred, position, class: className, children } = { ...setup, ...props }
    return <header
      class={cls('navbar', className)}
      data-position={position}
      data-max-width={maxWidth}
      {...(bordered ? { 'data-bordered': '' } : {})}
      {...(blurred ? { 'data-blurred': '' } : {})}
    >
      <div class="navbar-container">
        {children}
      </div>
    </header>
  }
}

export interface NavbarBrandSetup {}

export interface NavbarBrandProps {
  class?: string
  children?: RemixNode
}

export function NavbarBrand(handle: Handle<NavbarBrandProps & { setup?: NavbarBrandSetup }>) {
  const _setup = handle.props.setup ?? {}

  return () => {
    const { class: className, children } = handle.props
    return (
    <div class={cls('navbar-brand', className)}>
      {children}
    </div>
  )
  }
}

export interface NavbarContentSetup {
  justify?: 'start' | 'center' | 'end'
}

export interface NavbarContentProps extends NavbarContentSetup {
  class?: string
  children?: RemixNode
}

export function NavbarContent(handle: Handle<NavbarContentProps & { setup?: NavbarContentSetup }>) {
  const setup = handle.props.setup ?? {}

  return () => {
    const { justify = setup.justify, class: className, children } = handle.props
    return (
    <div class={cls('navbar-content', className)} data-justify={justify}>
      {children}
    </div>
  )
  }
}

export interface NavbarItemSetup {}

export interface NavbarItemProps {
  active?: boolean
  class?: string
  children?: RemixNode
}

export function NavbarItem(handle: Handle<NavbarItemProps & { setup?: NavbarItemSetup }>) {
  const _setup = handle.props.setup ?? {}

  return () => {
    const { active, class: className, children } = handle.props
    return (
    <div
      class={cls('navbar-item', className)}
      data-active={active ? 'true' : undefined}
    >
      {children}
    </div>
  )
  }
}

export interface NavbarMenuToggleSetup {}

export interface NavbarMenuToggleProps {
  isOpen?: boolean
  /** Id of the NavbarMenu this toggle controls. */
  menuId?: string
  onChange?: (isOpen: boolean) => void
  class?: string
  children?: RemixNode
}

export function NavbarMenuToggle(handle: Handle<NavbarMenuToggleProps & { setup?: NavbarMenuToggleSetup }>) {
  const _setup = handle.props.setup ?? {}

  return () => {
    const { isOpen, menuId, onChange, class: className, children } = handle.props
    return (
    <button
      type="button"
      class={cls('navbar-toggle', className)}
      aria-label="Toggle navigation"
      aria-expanded={isOpen ? 'true' : 'false'}
      aria-controls={menuId}
      mix={on('click', () => onChange?.(!isOpen))}
    >
      {children ?? <span class="navbar-toggle-icon">{'\u2630'}</span>}
    </button>
  )
  }
}

export interface NavbarMenuSetup {}

export interface NavbarMenuProps {
  id?: string
  isOpen?: boolean
  class?: string
  children?: RemixNode
}

export function NavbarMenu(handle: Handle<NavbarMenuProps & { setup?: NavbarMenuSetup }>) {
  const _setup = handle.props.setup ?? {}

  return () => {
    const { id, isOpen, class: className, children } = handle.props
    return (
    <div
      id={id}
      class={cls('navbar-menu', className)}
      role="menu"
      data-open={isOpen ? 'true' : undefined}
      hidden={!isOpen || undefined}
    >
      {children}
    </div>
  )
  }
}
