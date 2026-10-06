import { ref } from '@remix-run/component'
import type { Handle, RemixNode } from '@remix-run/component'
import { cls } from '@umstack/core'
import '@umstack/core/css/dropdown'

export interface DropdownSetup {
  disableAnimation?: boolean
}

export interface DropdownProps {
  trigger?: RemixNode
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (isOpen: boolean) => void
  class?: string
  children?: RemixNode
}

export function Dropdown(handle: Handle, setup: DropdownSetup = {}) {
  let { disableAnimation } = setup

  let menuEl: HTMLElement | undefined
  let triggerEl: HTMLButtonElement | undefined
  let prevOpen: boolean | undefined
  let hasAppliedDefaultOpen = false
  let current: DropdownProps = {}
  let id = `dropdown-${handle.id}`
  let triggerId = `${id}-trigger`

  function syncTrigger(isOpen: boolean) {
    if (!triggerEl) return
    triggerEl.setAttribute('aria-expanded', String(isOpen))
    if (isOpen) {
      triggerEl.setAttribute('data-open', 'true')
    } else {
      triggerEl.removeAttribute('data-open')
    }
  }

  return (props: DropdownProps) => {
    current = props
    const {
      trigger,
      open,
      defaultOpen,
      class: className,
      children,
    } = props
    let controlled = open !== undefined

    if (controlled && open !== prevOpen) {
      prevOpen = open
      handle.queueTask(() => {
        if (!menuEl) return
        if (open && !menuEl.matches(':popover-open')) menuEl.showPopover()
        if (!open && menuEl.matches(':popover-open')) menuEl.hidePopover()
        syncTrigger(Boolean(open))
      })
    } else if (!controlled && defaultOpen && !hasAppliedDefaultOpen) {
      hasAppliedDefaultOpen = true
      handle.queueTask(() => {
        if (!menuEl || menuEl.matches(':popover-open')) return
        menuEl.showPopover()
        syncTrigger(true)
      })
    }

    return (
      <>
        {trigger && (
          <button
            id={triggerId}
            type="button"
            popovertarget={!controlled ? id : undefined}
            class="dropdown-trigger"
            aria-controls={id}
            aria-haspopup="menu"
            aria-expanded={controlled ? Boolean(open) : Boolean(prevOpen)}
            mix={[
              ref((node: HTMLButtonElement, signal: AbortSignal) => {
                triggerEl = node
                syncTrigger(current.open !== undefined ? current.open : Boolean(prevOpen))
                node.addEventListener('click', (event: Event) => {
                  if (current.open === undefined) return
                  event.preventDefault()
                  current.onOpenChange?.(!current.open)
                }, { signal })
                signal.addEventListener('abort', () => { triggerEl = undefined })
              }),
            ]}
          >
            {trigger}
          </button>
        )}
        <div
          id={id}
          class={cls('dropdown', className)}
          popover={controlled ? 'manual' : 'auto'}
          role="menu"
          aria-labelledby={triggerId}
          mix={[
            ref((node: HTMLElement, signal: AbortSignal) => {
              menuEl = node
              node.addEventListener('toggle', (event: Event) => {
                let nextState =
                  'newState' in event
                    ? (event as Event & { newState?: string }).newState
                    : menuEl?.matches(':popover-open')
                      ? 'open'
                      : 'closed'
                let nextOpen = nextState === 'open'
                prevOpen = nextOpen
                syncTrigger(nextOpen)
                current.onOpenChange?.(nextOpen)
              }, { signal })
              signal.addEventListener('abort', () => { menuEl = undefined })
            }),
          ]}
          {...(disableAnimation && { 'data-disable-animation': '' })}
        >
          {children}
        </div>
      </>
    )
  }
}

export interface DropdownItemProps {
  active?: boolean
  disabled?: boolean
  danger?: boolean
  class?: string
  children?: RemixNode
}

export function DropdownItem(handle: Handle, _setup: {} = {}) {
  return ({ active, disabled, danger, class: className, children }: DropdownItemProps) => (
    <div
      class={cls('dropdown-item', className)}
      role="menuitem"
      aria-disabled={disabled || undefined}
      tabIndex={disabled ? -1 : 0}
      data-active={active ? 'true' : undefined}
      data-disabled={disabled ? 'true' : undefined}
      data-danger={danger ? 'true' : undefined}
    >
      {children}
    </div>
  )
}
