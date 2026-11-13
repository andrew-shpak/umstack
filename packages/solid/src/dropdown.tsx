import '@umstack/core/css/dropdown'
import { splitProps, onMount, createUniqueId } from 'solid-js'
import type { JSX, ParentProps } from 'solid-js'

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
  const [local, rest] = splitProps(props, [...DROPDOWN_LOCAL_KEYS])
  const autoId = createUniqueId()
  const id = `dropdown-${autoId}`
  const triggerId = `dropdown-trigger-${autoId}`
  const controlled = () => local.open !== undefined
  let menuEl!: HTMLDivElement

  onMount(() => {
    menuEl.addEventListener('toggle', (e) => {
      const toggleEvent = e as ToggleEvent
      const nextOpen = toggleEvent.newState === 'open'
      local.onOpenChange?.(nextOpen)
    })

    if (!controlled() && local.defaultOpen) {
      try { menuEl.showPopover() } catch {}
    }
  })

  return (
    <>
      {local.trigger && (
        <button
          id={triggerId}
          type="button"
          class="dropdown-trigger"
          popovertarget={!controlled() ? id : undefined}
          aria-controls={id}
          aria-haspopup="menu"
          aria-expanded={controlled() ? Boolean(local.open) : undefined}
          onClick={(e) => {
            if (!controlled()) return
            e.preventDefault()
            local.onOpenChange?.(!local.open)
          }}
        >
          {local.trigger}
        </button>
      )}
      <div
        ref={(node: HTMLDivElement) => {
          menuEl = node
          local.ref?.(node)
        }}
        id={id}
        class={local.class ? `dropdown ${local.class}` : 'dropdown'}
        popover={controlled() ? 'manual' : 'auto'}
        role="menu"
        aria-labelledby={triggerId}
        data-disable-animation={local.disableAnimation || undefined}
        {...rest}
      >
        {local.children}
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
  const [local, rest] = splitProps(props, [...DROPDOWN_ITEM_LOCAL_KEYS])

  return (
    <button type="button" disabled={local.disabled}
      ref={local.ref}
      class={local.class ? `dropdown-item ${local.class}` : 'dropdown-item'}
      role="menuitem"
      tabIndex={local.disabled ? -1 : 0}
      data-active={local.active ? 'true' : undefined}
      data-disabled={local.disabled ? 'true' : undefined}
      data-danger={local.danger ? 'true' : undefined}
      onClick={local.onClick}
      {...rest}
    >
      {local.children}
    </button>
  )
}
