import type { Handle, RemixNode } from '@remix-run/component'
import { cls } from '@umstack/core'
import type { CollectionOptions } from '@umstack/core'
import '@umstack/core/css/menu'
import { collectionAction, createCollectionBinding } from './collection.js'

export interface MenuSetup {}

export interface MenuProps extends CollectionOptions {
  label?: string
  'aria-label'?: string
  'aria-labelledby'?: string
  class?: string
  children?: RemixNode
}

export function Menu(handle: Handle<MenuProps & { setup?: MenuSetup }>) {
  const _setup = handle.props.setup ?? {}

  let current: MenuProps = {}
  const binding = createCollectionBinding(handle, 'menu', () => current)
  return () => {
    const props = handle.props

    current = props
    handle.queueTask(binding.sync)
    return (
      <div
        class={cls('menu', props.class)}
        role="menu"
        data-collection="menu"
        aria-label={props['aria-label'] ?? props.label}
        aria-labelledby={props['aria-labelledby']}
        mix={binding.mix}
      >
        {props.children}
      </div>
    )
  }
}

export interface MenuItemProps {
  value?: string
  textValue?: string
  onAction?: (key: string) => void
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

export function MenuItem(handle: Handle<MenuItemProps & { setup?: {} }>) {
  const _setup = handle.props.setup ?? {}

  return () => {
    const {
    value,
    textValue,
    onAction,
    icon,
    shortcut,
    description,
    active,
    selected,
    disabled,
    danger,
    class: className,
    children,
  } = handle.props
    return (
    <div
      class={cls('menu-item', className)}
      role="menuitem"
      data-collection-item=""
      data-key={value ?? handle.id}
      data-text-value={textValue}
      data-item-disabled={disabled || undefined}
      data-selected-prop={String(Boolean(selected))}
      aria-disabled={disabled || undefined}
      tabIndex={disabled ? -1 : 0}
      data-active={active ? 'true' : undefined}
      data-selected={selected ? 'true' : undefined}
      data-disabled={disabled ? 'true' : undefined}
      data-danger={danger ? 'true' : undefined}
      mix={[collectionAction(onAction)]}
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
}

export interface MenuSectionProps {
  title?: string
  'aria-label'?: string
  class?: string
  children?: RemixNode
}

export function MenuSection(handle: Handle<MenuSectionProps & { setup?: {} }>) {
  const _setup = handle.props.setup ?? {}

  return () => {
    const { title, 'aria-label': label, class: className, children } = handle.props
    return (
    <div class={cls('menu-section', className)} role="group" aria-label={label ?? title}>
      {title && <div class="menu-section-title">{title}</div>}
      {children}
    </div>
  )
  }
}

export function MenuDivider(handle: Handle<{} & { setup?: {} }>) {
  const _setup = handle.props.setup ?? {}

  return () => <hr class="menu-divider" />
}
