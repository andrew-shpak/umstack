import { clickOnActivationKey } from '@umstack/core'
import '@umstack/core/css/listbox'
import { omit } from 'solid-js'
import type { ParentProps } from 'solid-js'
import type { JSX } from '@solidjs/web'
import { callHandler } from './events.js'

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
  const rest = omit(props, ...LISTBOX_LOCAL_KEYS)

  return (
    <div
      ref={props.ref}
      class={props.class ? `listbox ${props.class}` : 'listbox'}
      role="listbox"
      aria-multiselectable={props.selectionMode === 'multiple' ? 'true' : undefined}
      {...rest}
    >
      {props.children}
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
  const rest = omit(props, ...LISTBOX_ITEM_LOCAL_KEYS)

  return (
    <div
      ref={props.ref}
      class={props.class ? `listbox-item ${props.class}` : 'listbox-item'}
      role="option"
      aria-selected={props.selected ? 'true' : 'false'}
      aria-disabled={props.disabled ? 'true' : undefined}
      data-selected={props.selected ? 'true' : undefined}
      data-active={props.active ? 'true' : undefined}
      data-disabled={props.disabled ? 'true' : undefined}
      tabindex={props.disabled ? -1 : 0}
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
      {props.startContent && <span class="listbox-item-start">{props.startContent}</span>}
      <span class="listbox-item-content">
        {props.children}
        {props.description && <span class="listbox-item-description">{props.description}</span>}
      </span>
      {props.endContent && <span class="listbox-item-end">{props.endContent}</span>}
    </div>
  )
}

export interface ListboxSectionProps extends ParentProps {
  title?: string
  'aria-label'?: string
  class?: string
}

const LISTBOX_SECTION_LOCAL_KEYS = [
  'children', 'class', 'title', 'aria-label',
] as const

export function ListboxSection(props: ListboxSectionProps) {
  const rest = omit(props, ...LISTBOX_SECTION_LOCAL_KEYS)

  return (
    <div
      class={props.class ? `listbox-section ${props.class}` : 'listbox-section'}
      role="group"
      aria-label={props['aria-label'] ?? props.title}
      {...rest}
    >
      {props.title && <div class="listbox-section-title">{props.title}</div>}
      {props.children}
    </div>
  )
}
