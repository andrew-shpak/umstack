import '@umstack/core/css/navbar'
import { cls } from '@umstack/core'
import type { NavbarMaxWidth } from '@umstack/core'
import { splitProps, type ParentProps } from 'solid-js'

export interface NavbarProps extends ParentProps {
  maxWidth?: NavbarMaxWidth
  bordered?: boolean
  blurred?: boolean
  position?: 'static' | 'sticky'
  class?: string
}

export function Navbar(props: NavbarProps) {
  const [local, others] = splitProps(props, [
    'maxWidth', 'bordered', 'blurred', 'position', 'class', 'children',
  ])

  return (
    <header
      class={cls('navbar', local.class)}
      data-position={local.position}
      data-max-width={local.maxWidth}
      {...(local.bordered ? { 'data-bordered': '' } : {})}
      {...(local.blurred ? { 'data-blurred': '' } : {})}
      {...others}
    >
      <div class="navbar-container">
        {local.children}
      </div>
    </header>
  )
}

export interface NavbarBrandProps extends ParentProps {
  class?: string
}

export function NavbarBrand(props: NavbarBrandProps) {
  const [local, others] = splitProps(props, ['class', 'children'])

  return (
    <div class={cls('navbar-brand', local.class)} {...others}>
      {local.children}
    </div>
  )
}

export interface NavbarContentProps extends ParentProps {
  justify?: 'start' | 'center' | 'end'
  class?: string
}

export function NavbarContent(props: NavbarContentProps) {
  const [local, others] = splitProps(props, ['justify', 'class', 'children'])

  return (
    <div class={cls('navbar-content', local.class)} data-justify={local.justify} {...others}>
      {local.children}
    </div>
  )
}

export interface NavbarItemProps extends ParentProps {
  active?: boolean
  class?: string
}

export function NavbarItem(props: NavbarItemProps) {
  const [local, others] = splitProps(props, ['active', 'class', 'children'])

  return (
    <div
      class={cls('navbar-item', local.class)}
      data-active={local.active ? 'true' : undefined}
      {...others}
    >
      {local.children}
    </div>
  )
}

export interface NavbarMenuToggleProps extends ParentProps {
  isOpen?: boolean
  onChange?: (isOpen: boolean) => void
  class?: string
}

export function NavbarMenuToggle(props: NavbarMenuToggleProps) {
  const [local, others] = splitProps(props, ['isOpen', 'onChange', 'class', 'children'])

  const handleClick = () => {
    local.onChange?.(!local.isOpen)
  }

  return (
    <button
      type="button"
      class={cls('navbar-toggle', local.class)}
      aria-label="Toggle navigation"
      aria-expanded={local.isOpen || undefined}
      onClick={handleClick}
      {...others}
    >
      {local.children ?? <span class="navbar-toggle-icon">{'\u2630'}</span>}
    </button>
  )
}

export interface NavbarMenuProps extends ParentProps {
  isOpen?: boolean
  class?: string
}

export function NavbarMenu(props: NavbarMenuProps) {
  const [local, others] = splitProps(props, ['isOpen', 'class', 'children'])

  return (
    <div
      class={cls('navbar-menu', local.class)}
      role="menu"
      data-open={local.isOpen ? 'true' : undefined}
      {...others}
    >
      {local.children}
    </div>
  )
}
