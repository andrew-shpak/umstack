import '@umstack/core/css/popover'
import { splitProps, onMount, onCleanup, createUniqueId } from 'solid-js'
import type { JSX, ParentProps } from 'solid-js'
import type { PopoverPlacement } from '@umstack/core'

declare module 'solid-js' {
  namespace JSX {
    interface IntrinsicElements {}
  }
}

export interface PopoverProps extends ParentProps {
  'aria-label'?: string
  'aria-labelledby'?: string
  'aria-describedby'?: string
  id?: string
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  placement?: PopoverPlacement
  showArrow?: boolean
  role?: 'dialog' | 'menu' | 'listbox' | 'tooltip' | 'alertdialog' | 'tree'
  disableAnimation?: boolean
  trigger?: JSX.Element
  class?: string
  ref?: (el: HTMLElement) => void
}

const POPOVER_LOCAL_KEYS = [
  'children', 'class', 'ref', 'id', 'open', 'defaultOpen', 'onOpenChange',
  'placement', 'showArrow', 'role', 'disableAnimation', 'trigger',
] as const

export function Popover(props: PopoverProps) {
  const [local, rest] = splitProps(props, [...POPOVER_LOCAL_KEYS])
  const autoId = createUniqueId()
  const resolvedId = () => local.id || `popover-${autoId}`
  const controlled = () => local.open !== undefined
  let popoverEl!: HTMLDivElement
  let triggerEl!: HTMLButtonElement

  onMount(() => {
    popoverEl.addEventListener('toggle', (e) => {
      const toggleEvent = e as ToggleEvent
      const nextOpen = toggleEvent.newState === 'open'
      local.onOpenChange?.(nextOpen)
    })

    if (!controlled() && local.defaultOpen) {
      try { popoverEl.showPopover() } catch {}
    }
  })

  return (
    <>
      {local.trigger && (
        <button
          ref={triggerEl!}
          type="button"
          class="popover-trigger"
          popovertarget={!controlled() ? resolvedId() : undefined}
          aria-controls={resolvedId()}
          aria-haspopup={(local.role || 'dialog') as 'dialog' | 'menu' | 'listbox' | 'tree' | 'true'}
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
          popoverEl = node
          local.ref?.(node)
        }}
        id={resolvedId()}
        class={local.class ? `popover ${local.class}` : 'popover'}
        popover={controlled() ? 'manual' : 'auto'}
        role={local.role || 'dialog'}
        data-placement={local.placement || 'bottom'}
        data-disable-animation={local.disableAnimation || undefined}
        {...rest}
      >
        {local.showArrow && <span class="popover-arrow" aria-hidden="true" />}
        {local.children}
      </div>
    </>
  )
}
