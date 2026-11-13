import type { Handle, RemixNode } from '@remix-run/component'
import { cls } from '@umstack/core'
import type { CollectionOptions } from '@umstack/core'
import '@umstack/core/css/listbox'
import { collectionAction, createCollectionBinding } from './collection.js'

export interface ListboxSetup {
  selectionMode?: 'none' | 'single' | 'multiple'
}

export interface ListboxProps extends CollectionOptions {
  label?: string
  'aria-label'?: string
  'aria-labelledby'?: string
  class?: string
  children?: RemixNode
}

export function Listbox(handle: Handle<ListboxProps & { setup?: ListboxSetup }>) {
  const setup = handle.props.setup ?? {}

  let current: ListboxProps = {}
  const binding = createCollectionBinding(handle, 'listbox', () => ({ selectionMode: setup.selectionMode, ...current }))

  return () => {
    const props = handle.props

    current = props
    handle.queueTask(binding.sync)
    return (
      <div
        class={cls('listbox', props.class)}
        role="listbox"
        data-collection="listbox"
        aria-label={props['aria-label'] ?? props.label}
        aria-labelledby={props['aria-labelledby']}
        mix={binding.mix}
      >
        {props.children}
      </div>
    )
  }
}

export interface ListboxItemProps {
  value?: string
  textValue?: string
  onAction?: (key: string) => void
  description?: RemixNode
  startContent?: RemixNode
  endContent?: RemixNode
  selected?: boolean
  active?: boolean
  disabled?: boolean
  class?: string
  children?: RemixNode
}

export function ListboxItem(handle: Handle<ListboxItemProps & { setup?: {} }>) {
  const _setup = handle.props.setup ?? {}

  return () => {
    const {
    value,
    textValue,
    onAction,
    description,
    startContent,
    endContent,
    selected,
    active,
    disabled,
    class: className,
    children,
  } = handle.props
    return (
    <div
      class={cls('listbox-item', className)}
      role="option"
      data-collection-item=""
      data-key={value ?? handle.id}
      data-text-value={textValue}
      data-item-disabled={disabled || undefined}
      data-selected-prop={String(Boolean(selected))}
      aria-selected={Boolean(selected)}
      aria-disabled={disabled || undefined}
      data-selected={selected ? 'true' : undefined}
      data-active={active ? 'true' : undefined}
      data-disabled={disabled ? 'true' : undefined}
      tabIndex={disabled ? -1 : 0}
      mix={[collectionAction(onAction)]}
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
}

export interface ListboxSectionProps {
  title?: string
  'aria-label'?: string
  class?: string
  children?: RemixNode
}

export function ListboxSection(handle: Handle<ListboxSectionProps & { setup?: {} }>) {
  const _setup = handle.props.setup ?? {}

  return () => {
    const { title, 'aria-label': label, class: className, children } = handle.props
    return (
    <div class={cls('listbox-section', className)} role="group" aria-label={label ?? title}>
      {title && <div class="listbox-section-title">{title}</div>}
      {children}
    </div>
  )
  }
}
