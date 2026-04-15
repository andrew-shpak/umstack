import type { Handle, RemixNode } from '@remix-run/component'
import { cls } from '@umstack/core'
import '@umstack/core/css/menu'

export interface MenuSetup {}

export interface MenuProps {
  class?: string
  children?: RemixNode
}

export function Menu(handle: Handle, _setup: MenuSetup = {}) {
  return ({ class: className, children }: MenuProps) => (
    <div
      class={cls('menu', className)}
      role="menu"
    >
      {children}
    </div>
  )
}

export interface MenuItemProps {
  icon?: RemixNode
  shortcut?: string
  description?: RemixNode
  active?: boolean
  selected?: boolean
  disabled?: boolean
  danger?: boolean
  class?: string
  children?: RemixNode
}

export function MenuItem(handle: Handle, _setup: {} = {}) {
  return ({
    icon,
    shortcut,
    description,
    active,
    selected,
    disabled,
    danger,
    class: className,
    children,
  }: MenuItemProps) => (
    <div
      class={cls('menu-item', className)}
      role="menuitem"
      tabIndex={disabled ? -1 : 0}
      data-active={active ? 'true' : undefined}
      data-selected={selected ? 'true' : undefined}
      data-disabled={disabled ? 'true' : undefined}
      data-danger={danger ? 'true' : undefined}
    >
      {icon && <span class="menu-item-icon">{icon}</span>}
      <span class="menu-item-content">
        {children}
        {description && <span class="menu-item-description">{description}</span>}
      </span>
      {shortcut && <span class="menu-item-shortcut">{shortcut}</span>}
    </div>
  )
}

export interface MenuSectionProps {
  title?: string
  class?: string
  children?: RemixNode
}

export function MenuSection(handle: Handle, _setup: {} = {}) {
  return ({ title, class: className, children }: MenuSectionProps) => (
    <div class={cls('menu-section', className)} role="group">
      {title && <div class="menu-section-title">{title}</div>}
      {children}
    </div>
  )
}

export function MenuDivider(handle: Handle, _setup: {} = {}) {
  return () => <div class="menu-divider" role="separator" />
}
