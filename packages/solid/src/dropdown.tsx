import '@umstack/core/css/dropdown'
import { omit, onSettled, createUniqueId } from 'solid-js'
import type { ParentProps } from 'solid-js'
import type { JSX } from '@solidjs/web'

export interface DropdownProps extends ParentProps {
  trigger?: JSX.Element
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  disableAnimation?: boolean
  class?: string
  ref?: (el: HTMLElement) => void
}

const DROPDOWN_LOCAL_KEYS = [
  'children', 'class', 'ref', 'trigger', 'open', 'defaultOpen',
  'onOpenChange', 'disableAnimation',
] as const

export function Dropdown(props: DropdownProps) {
  const rest = omit(props, ...DROPDOWN_LOCAL_KEYS)
  const autoId = createUniqueId()
  const id = `dropdown-${autoId}`
  const triggerId = `dropdown-trigger-${autoId}`
  const controlled = () => props.open !== undefined
  let menuEl!: HTMLDivElement

  onSettled(() => {
    menuEl.addEventListener('toggle', (e) => {
      const toggleEvent = e as ToggleEvent
      const nextOpen = toggleEvent.newState === 'open'
      props.onOpenChange?.(nextOpen)
    })

    if (!controlled() && props.defaultOpen) {
      try { menuEl.showPopover() } catch {}
    }
  })

  return (
    <>
      {props.trigger && (
        <button
          id={triggerId}
          type="button"
          class="dropdown-trigger"
          popovertarget={!controlled() ? id : undefined}
          aria-controls={id}
          aria-haspopup="menu"
          aria-expanded={controlled() ? (props.open ? 'true' : 'false') : undefined}
          onClick={(e) => {
            if (!controlled()) return
            e.preventDefault()
            props.onOpenChange?.(!props.open)
          }}
        >
          {props.trigger}
        </button>
      )}
      <div
        ref={(node: HTMLDivElement) => {
          menuEl = node
          props.ref?.(node)
        }}
        id={id}
        class={props.class ? `dropdown ${props.class}` : 'dropdown'}
        popover={controlled() ? 'manual' : 'auto'}
        role="menu"
        aria-labelledby={triggerId}
        data-disable-animation={props.disableAnimation || undefined}
        {...rest}
      >
        {props.children}
      </div>
    </>
  )
}

export interface DropdownItemProps extends ParentProps {
  active?: boolean
  disabled?: boolean
  danger?: boolean
  class?: string
  ref?: (el: HTMLElement) => void
  onClick?: JSX.EventHandler<HTMLButtonElement, MouseEvent>
}

const DROPDOWN_ITEM_LOCAL_KEYS = [
  'children', 'class', 'ref', 'active', 'disabled', 'danger', 'onClick',
] as const

export function DropdownItem(props: DropdownItemProps) {
  const rest = omit(props, ...DROPDOWN_ITEM_LOCAL_KEYS)

  return (
    <button type="button" disabled={props.disabled}
      ref={props.ref}
      class={props.class ? `dropdown-item ${props.class}` : 'dropdown-item'}
      role="menuitem"
      tabindex={props.disabled ? -1 : 0}
      data-active={props.active ? 'true' : undefined}
      data-disabled={props.disabled ? 'true' : undefined}
      data-danger={props.danger ? 'true' : undefined}
      onClick={props.onClick}
      {...rest}
    >
      {props.children}
    </button>
  )
}
