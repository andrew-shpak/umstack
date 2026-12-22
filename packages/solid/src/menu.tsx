import { clickOnActivationKey } from '@umstack/core'
import '@umstack/core/css/menu'
import { omit } from 'solid-js'
import type { ParentProps } from 'solid-js'
import type { JSX } from '@solidjs/web'
import { callHandler } from './events.js'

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
  const rest = omit(props, ...MENU_LOCAL_KEYS)

  return (
    <div
      ref={props.ref}
      class={props.class ? `menu ${props.class}` : 'menu'}
      role="menu"
      {...rest}
    >
      {props.children}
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
  const rest = omit(props, ...MENU_ITEM_LOCAL_KEYS)

  return (
    <div
      ref={props.ref}
      class={props.class ? `menu-item ${props.class}` : 'menu-item'}
      role="menuitem"
      aria-disabled={props.disabled ? 'true' : undefined}
      tabindex={props.disabled ? -1 : 0}
      data-active={props.active ? 'true' : undefined}
      data-selected={props.selected ? 'true' : undefined}
      data-disabled={props.disabled ? 'true' : undefined}
      data-danger={props.danger ? 'true' : undefined}
      onClick={event => {
        if (props.disabled) {
          event.preventDefault()
          return
        }
        callHandler(props.onClick, event)
      }}
      onKeyDown={event => { if (!props.disabled) clickOnActivationKey(event) }}
      {...rest}
    >
      {props.icon && <span class="menu-item-icon" aria-hidden="true">{props.icon}</span>}
      <span class="menu-item-content">
        {props.children}
        {props.description && <span class="menu-item-description">{props.description}</span>}
      </span>
      {props.shortcut && <span class="menu-item-shortcut">{props.shortcut}</span>}
    </div>
  )
}

export interface MenuSectionProps extends ParentProps {
  title?: string
  'aria-label'?: string
  class?: string
}

const MENU_SECTION_LOCAL_KEYS = [
  'children', 'class', 'title', 'aria-label',
] as const

export function MenuSection(props: MenuSectionProps) {
  const rest = omit(props, ...MENU_SECTION_LOCAL_KEYS)

  return (
    <div
      class={props.class ? `menu-section ${props.class}` : 'menu-section'}
      role="group"
      aria-label={props['aria-label'] ?? props.title}
      {...rest}
    >
      {props.title && <div class="menu-section-title">{props.title}</div>}
      {props.children}
    </div>
  )
}

export function MenuDivider() {
  return <hr class="menu-divider" />
}
