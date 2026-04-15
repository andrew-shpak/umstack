import { ref } from '@remix-run/component'
import type { Handle, RemixNode } from '@remix-run/component'
import { cls } from '@umstack/core'
import '@umstack/core/css/listbox'

export interface ListboxSetup {
  selectionMode?: 'single' | 'multiple'
}

export interface ListboxProps {
  class?: string
  children?: RemixNode
}

export function Listbox(handle: Handle, setup: ListboxSetup = {}) {
  let { selectionMode } = setup

  return ({ class: className, children }: ListboxProps) => (
    <div
      class={cls('listbox', className)}
      role="listbox"
      aria-multiselectable={selectionMode === 'multiple' || undefined}
    >
      {children}
    </div>
  )
}

export interface ListboxItemProps {
  description?: RemixNode
  startContent?: RemixNode
  endContent?: RemixNode
  selected?: boolean
  active?: boolean
  disabled?: boolean
  class?: string
  children?: RemixNode
}

export function ListboxItem(handle: Handle, _setup: {} = {}) {
  return ({
    description,
    startContent,
    endContent,
    selected,
    active,
    disabled,
    class: className,
    children,
  }: ListboxItemProps) => (
    <div
      class={cls('listbox-item', className)}
      role="option"
      aria-selected={selected || undefined}
      data-selected={selected ? 'true' : undefined}
      data-active={active ? 'true' : undefined}
      data-disabled={disabled ? 'true' : undefined}
      tabIndex={disabled ? -1 : 0}
    >
      {startContent && <span class="listbox-item-start">{startContent}</span>}
      <span class="listbox-item-content">
        {children}
        {description && <span class="listbox-item-description">{description}</span>}
      </span>
      {endContent && <span class="listbox-item-end">{endContent}</span>}
    </div>
  )
}

export interface ListboxSectionProps {
  title?: string
  class?: string
  children?: RemixNode
}

export function ListboxSection(handle: Handle, _setup: {} = {}) {
  return ({ title, class: className, children }: ListboxSectionProps) => (
    <div class={cls('listbox-section', className)} role="group">
      {title && <div class="listbox-section-title">{title}</div>}
      {children}
    </div>
  )
}
