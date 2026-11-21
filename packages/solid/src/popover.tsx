import '@umstack/core/css/popover'
import { omit, onSettled, onCleanup, createUniqueId } from 'solid-js'
import type { ParentProps } from 'solid-js'
import type { JSX } from '@solidjs/web'
import type { PopoverPlacement } from '@umstack/core'

declare module '@solidjs/web' {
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
  const rest = omit(props, ...POPOVER_LOCAL_KEYS)
  const autoId = createUniqueId()
  const resolvedId = () => props.id || `popover-${autoId}`
  const controlled = () => props.open !== undefined
  let popoverEl!: HTMLDivElement
  let triggerEl!: HTMLButtonElement

  onSettled(() => {
    popoverEl.addEventListener('toggle', (e) => {
      const toggleEvent = e as ToggleEvent
      const nextOpen = toggleEvent.newState === 'open'
      props.onOpenChange?.(nextOpen)
    })

    if (!controlled() && props.defaultOpen) {
      try { popoverEl.showPopover() } catch {}
    }
  })

  return (
    <>
      {props.trigger && (
        <button
          ref={triggerEl!}
          type="button"
          class="popover-trigger"
          popovertarget={!controlled() ? resolvedId() : undefined}
          aria-controls={resolvedId()}
          aria-haspopup={(props.role || 'dialog') as 'dialog' | 'menu' | 'listbox' | 'tree' | 'true'}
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
          popoverEl = node
          props.ref?.(node)
        }}
        id={resolvedId()}
        class={props.class ? `popover ${props.class}` : 'popover'}
        popover={controlled() ? 'manual' : 'auto'}
        role={props.role || 'dialog'}
        data-placement={props.placement || 'bottom'}
        data-disable-animation={props.disableAnimation || undefined}
        {...rest}
      >
        {props.showArrow && <span class="popover-arrow" aria-hidden="true" />}
        {props.children}
      </div>
    </>
  )
}
