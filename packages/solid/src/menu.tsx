import '@umstack/core/css/menu'
import { splitProps } from 'solid-js'
import type { JSX, ParentProps } from 'solid-js'

export interface MenuProps extends ParentProps {
  'aria-label'?: string
  'aria-labelledby'?: string
  'aria-describedby'?: string
  class?: string
  ref?: (el: HTMLDivElement) => void
}

const MENU_LOCAL_KEYS = [
  'children', 'class', 'ref',
] as const

export function Menu(props: MenuProps) {
  const [local, rest] = splitProps(props, [...MENU_LOCAL_KEYS])

  return (
    <div
      ref={local.ref}
      class={local.class ? `menu ${local.class}` : 'menu'}
      role="menu"
      {...rest}
    >
      {local.children}
    </div>
  )
}

export interface MenuItemProps extends ParentProps {
  icon?: JSX.Element
  shortcut?: string
  description?: JSX.Element
  active?: boolean
  selected?: boolean
  disabled?: boolean
  danger?: boolean
  class?: string
  ref?: (el: HTMLDivElement) => void
  onClick?: JSX.EventHandler<HTMLDivElement, MouseEvent>
}

const MENU_ITEM_LOCAL_KEYS = [
  'children', 'class', 'ref', 'icon', 'shortcut', 'description',
  'active', 'selected', 'disabled', 'danger', 'onClick',
] as const

export function MenuItem(props: MenuItemProps) {
  const [local, rest] = splitProps(props, [...MENU_ITEM_LOCAL_KEYS])

  return (
    <div
      ref={local.ref}
      class={local.class ? `menu-item ${local.class}` : 'menu-item'}
      role="menuitem"
      tabIndex={local.disabled ? -1 : 0}
      data-active={local.active ? 'true' : undefined}
      data-selected={local.selected ? 'true' : undefined}
      data-disabled={local.disabled ? 'true' : undefined}
      data-danger={local.danger ? 'true' : undefined}
      onClick={local.onClick}
      {...rest}
    >
      {local.icon && <span class="menu-item-icon">{local.icon}</span>}
      <span class="menu-item-content">
        {local.children}
        {local.description && <span class="menu-item-description">{local.description}</span>}
      </span>
      {local.shortcut && <span class="menu-item-shortcut">{local.shortcut}</span>}
    </div>
  )
}

export interface MenuSectionProps extends ParentProps {
  title?: string
  class?: string
}

const MENU_SECTION_LOCAL_KEYS = [
  'children', 'class', 'title',
] as const

export function MenuSection(props: MenuSectionProps) {
  const [local, rest] = splitProps(props, [...MENU_SECTION_LOCAL_KEYS])

  return (
    <div
      class={local.class ? `menu-section ${local.class}` : 'menu-section'}
      role="group"
      {...rest}
    >
      {local.title && <div class="menu-section-title">{local.title}</div>}
      {local.children}
    </div>
  )
}

export function MenuDivider() {
  return <hr class="menu-divider" />
}
