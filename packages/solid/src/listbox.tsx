import '@umstack/core/css/listbox'
import { splitProps } from 'solid-js'
import type { JSX, ParentProps } from 'solid-js'

export interface ListboxProps extends ParentProps {
  'aria-label'?: string
  'aria-labelledby'?: string
  'aria-describedby'?: string
  selectionMode?: 'single' | 'multiple'
  class?: string
  ref?: (el: HTMLDivElement) => void
}

const LISTBOX_LOCAL_KEYS = [
  'children', 'class', 'ref', 'selectionMode',
] as const

export function Listbox(props: ListboxProps) {
  const [local, rest] = splitProps(props, [...LISTBOX_LOCAL_KEYS])

  return (
    <div
      ref={local.ref}
      class={local.class ? `listbox ${local.class}` : 'listbox'}
      role="listbox"
      aria-multiselectable={local.selectionMode === 'multiple' || undefined}
      {...rest}
    >
      {local.children}
    </div>
  )
}

export interface ListboxItemProps extends ParentProps {
  description?: JSX.Element
  startContent?: JSX.Element
  endContent?: JSX.Element
  selected?: boolean
  active?: boolean
  disabled?: boolean
  class?: string
  ref?: (el: HTMLDivElement) => void
  onClick?: JSX.EventHandler<HTMLDivElement, MouseEvent>
}

const LISTBOX_ITEM_LOCAL_KEYS = [
  'children', 'class', 'ref', 'description', 'startContent', 'endContent',
  'selected', 'active', 'disabled', 'onClick',
] as const

export function ListboxItem(props: ListboxItemProps) {
  const [local, rest] = splitProps(props, [...LISTBOX_ITEM_LOCAL_KEYS])

  return (
    <div
      ref={local.ref}
      class={local.class ? `listbox-item ${local.class}` : 'listbox-item'}
      role="option"
      aria-selected={local.selected || undefined}
      data-selected={local.selected ? 'true' : undefined}
      data-active={local.active ? 'true' : undefined}
      data-disabled={local.disabled ? 'true' : undefined}
      tabIndex={local.disabled ? -1 : 0}
      onClick={local.onClick}
      {...rest}
    >
      {local.startContent && <span class="listbox-item-start">{local.startContent}</span>}
      <span class="listbox-item-content">
        {local.children}
        {local.description && <span class="listbox-item-description">{local.description}</span>}
      </span>
      {local.endContent && <span class="listbox-item-end">{local.endContent}</span>}
    </div>
  )
}

export interface ListboxSectionProps extends ParentProps {
  title?: string
  class?: string
}

const LISTBOX_SECTION_LOCAL_KEYS = [
  'children', 'class', 'title',
] as const

export function ListboxSection(props: ListboxSectionProps) {
  const [local, rest] = splitProps(props, [...LISTBOX_SECTION_LOCAL_KEYS])

  return (
    <div
      class={local.class ? `listbox-section ${local.class}` : 'listbox-section'}
      role="group"
      {...rest}
    >
      {local.title && <div class="listbox-section-title">{local.title}</div>}
      {local.children}
    </div>
  )
}
