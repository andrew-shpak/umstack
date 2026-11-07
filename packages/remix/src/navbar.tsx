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

export function Navbar(handle: Handle, setup: NavbarSetup = {}) {
  return (props: NavbarProps) => {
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

export function NavbarBrand(handle: Handle, _setup: NavbarBrandSetup = {}) {
  return ({ class: className, children }: NavbarBrandProps) => (
    <div class={cls('navbar-brand', className)}>
      {children}
    </div>
  )
}

export interface NavbarContentSetup {
  justify?: 'start' | 'center' | 'end'
}

export interface NavbarContentProps extends NavbarContentSetup {
  class?: string
  children?: RemixNode
}

export function NavbarContent(handle: Handle, setup: NavbarContentSetup = {}) {
  return ({ justify = setup.justify, class: className, children }: NavbarContentProps) => (
    <div class={cls('navbar-content', className)} data-justify={justify}>
      {children}
    </div>
  )
}

export interface NavbarItemSetup {}

export interface NavbarItemProps {
  active?: boolean
  class?: string
  children?: RemixNode
}

export function NavbarItem(handle: Handle, _setup: NavbarItemSetup = {}) {
  return ({ active, class: className, children }: NavbarItemProps) => (
    <div
      class={cls('navbar-item', className)}
      data-active={active ? 'true' : undefined}
    >
      {children}
    </div>
  )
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

export function NavbarMenuToggle(handle: Handle, _setup: NavbarMenuToggleSetup = {}) {
  return ({ isOpen, menuId, onChange, class: className, children }: NavbarMenuToggleProps) => (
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

export interface NavbarMenuSetup {}

export interface NavbarMenuProps {
  id?: string
  isOpen?: boolean
  class?: string
  children?: RemixNode
}

export function NavbarMenu(handle: Handle, _setup: NavbarMenuSetup = {}) {
  return ({ id, isOpen, class: className, children }: NavbarMenuProps) => (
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
