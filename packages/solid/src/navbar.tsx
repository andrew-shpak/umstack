import '@umstack/core/css/navbar'
import { cls } from '@umstack/core'
import type { NavbarMaxWidth } from '@umstack/core'
import { omit, type ParentProps } from 'solid-js'

export interface NavbarProps extends ParentProps {
  maxWidth?: NavbarMaxWidth
  bordered?: boolean
  blurred?: boolean
  position?: 'static' | 'sticky'
  class?: string
}

export function Navbar(props: NavbarProps) {
  const others = omit(props,
    'maxWidth', 'bordered', 'blurred', 'position', 'class', 'children'
  )

  return (
    <header
      class={cls('navbar', props.class)}
      data-position={props.position}
      data-max-width={props.maxWidth}
      {...(props.bordered ? { 'data-bordered': '' } : {})}
      {...(props.blurred ? { 'data-blurred': '' } : {})}
      {...others}
    >
      <div class="navbar-container">
        {props.children}
      </div>
    </header>
  )
}

export interface NavbarBrandProps extends ParentProps {
  class?: string
}

export function NavbarBrand(props: NavbarBrandProps) {
  const others = omit(props, 'class', 'children')

  return (
    <div class={cls('navbar-brand', props.class)} {...others}>
      {props.children}
    </div>
  )
}

export interface NavbarContentProps extends ParentProps {
  justify?: 'start' | 'center' | 'end'
  class?: string
}

export function NavbarContent(props: NavbarContentProps) {
  const others = omit(props, 'justify', 'class', 'children')

  return (
    <div class={cls('navbar-content', props.class)} data-justify={props.justify} {...others}>
      {props.children}
    </div>
  )
}

export interface NavbarItemProps extends ParentProps {
  active?: boolean
  class?: string
}

export function NavbarItem(props: NavbarItemProps) {
  const others = omit(props, 'active', 'class', 'children')

  return (
    <div
      class={cls('navbar-item', props.class)}
      data-active={props.active ? 'true' : undefined}
      {...others}
    >
      {props.children}
    </div>
  )
}

export interface NavbarMenuToggleProps extends ParentProps {
  isOpen?: boolean
  onChange?: (isOpen: boolean) => void
  class?: string
}

export function NavbarMenuToggle(props: NavbarMenuToggleProps) {
  const others = omit(props, 'isOpen', 'onChange', 'class', 'children')

  const handleClick = () => {
    props.onChange?.(!props.isOpen)
  }

  return (
    <button
      type="button"
      class={cls('navbar-toggle', props.class)}
      aria-label="Toggle navigation"
      aria-expanded={props.isOpen ? 'true' : 'false'}
      onClick={handleClick}
      {...others}
    >
      {props.children ?? <span class="navbar-toggle-icon" aria-hidden="true">{'\u2630'}</span>}
    </button>
  )
}

export interface NavbarMenuProps extends ParentProps {
  isOpen?: boolean
  class?: string
}

export function NavbarMenu(props: NavbarMenuProps) {
  const others = omit(props, 'isOpen', 'class', 'children')

  return (
    <div
      class={cls('navbar-menu', props.class)}
      role="menu"
      data-open={props.isOpen ? 'true' : undefined}
      hidden={!props.isOpen || undefined}
      {...others}
    >
      {props.children}
    </div>
  )
}
