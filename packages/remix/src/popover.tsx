import { ref } from '@remix-run/component'
import type { Handle, MixValue, RemixNode } from '@remix-run/component'
import { cls } from '@umstack/core'
import type { PopoverPlacement } from '@umstack/core'
import '@umstack/core/css/popover'

export interface PopoverSetup {
  placement?: PopoverPlacement
  showArrow?: boolean
  role?: 'dialog' | 'menu' | 'listbox' | 'tooltip' | 'alertdialog' | 'tree'
  disableAnimation?: boolean
}

export interface PopoverProps {
  id?: string
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  trigger?: RemixNode
  class?: string
  children?: RemixNode
}

export function Popover(handle: Handle, setup: PopoverSetup = {}) {
  let { placement = 'bottom', showArrow, role = 'dialog', disableAnimation } = setup

  let popoverEl: HTMLElement | undefined
  let triggerEl: HTMLButtonElement | undefined
  let prevOpen: boolean | undefined
  let hasAppliedDefaultOpen = false
  let defaultId = `popover-${handle.id}`

  function syncTrigger(isOpen: boolean) {
    if (!triggerEl) return
    triggerEl.setAttribute('aria-expanded', String(isOpen))
    if (isOpen) {
      triggerEl.setAttribute('data-open', 'true')
    } else {
      triggerEl.removeAttribute('data-open')
    }
  }

  return ({
    id: propsId,
    open,
    defaultOpen,
    onOpenChange,
    trigger,
    class: className,
    children,
  }: PopoverProps) => {
    const resolvedId = propsId ?? defaultId
    const controlled = open !== undefined

    if (controlled && open !== prevOpen) {
      prevOpen = open
      handle.queueTask(() => {
        if (!popoverEl) return
        if (open && !popoverEl.matches(':popover-open')) popoverEl.showPopover()
        if (!open && popoverEl.matches(':popover-open')) popoverEl.hidePopover()
        syncTrigger(Boolean(open))
      })
    } else if (!controlled && defaultOpen && !hasAppliedDefaultOpen) {
      hasAppliedDefaultOpen = true
      handle.queueTask(() => {
        if (!popoverEl || popoverEl.matches(':popover-open')) return
        popoverEl.showPopover()
        syncTrigger(true)
      })
    }

    return (
      <>
        {trigger && (
          <button
            type="button"
            class="popover-trigger"
            popovertarget={!controlled ? resolvedId : undefined}
            aria-controls={resolvedId}
            aria-haspopup={role as 'dialog' | 'menu' | 'listbox' | 'tree' | 'true'}
            aria-expanded={controlled ? Boolean(open) : undefined}
            mix={[
              ref((node: HTMLButtonElement, signal: AbortSignal) => {
                triggerEl = node
                node.addEventListener('click', (event: Event) => {
                  if (!controlled) return
                  event.preventDefault()
                  onOpenChange?.(!open)
                }, { signal })
                signal.addEventListener('abort', () => { triggerEl = undefined })
              }),
            ]}
          >
            {trigger}
          </button>
        )}
        <div
          id={resolvedId}
          class={cls('popover', className)}
          popover={controlled ? 'manual' : 'auto'}
          role={role}
          data-placement={placement}
          {...(disableAnimation && { 'data-disable-animation': '' })}
          mix={[
            ref((node: HTMLElement, signal: AbortSignal) => {
              popoverEl = node
              node.addEventListener('toggle', (event: Event) => {
                let nextState =
                  'newState' in event
                    ? (event as Event & { newState?: string }).newState
                    : popoverEl?.matches(':popover-open')
                      ? 'open'
                      : 'closed'
                let nextOpen = nextState === 'open'
                prevOpen = nextOpen
                syncTrigger(nextOpen)
                onOpenChange?.(nextOpen)
              }, { signal })
              signal.addEventListener('abort', () => { popoverEl = undefined })
            }),
          ]}
        >
          {showArrow && <span class="popover-arrow" aria-hidden="true" />}
          {children}
        </div>
      </>
    )
  }
}
