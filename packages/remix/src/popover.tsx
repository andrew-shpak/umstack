import { ref } from '@remix-run/component'
import type { Handle, RemixNode } from '@remix-run/component'
import { cls } from '@umstack/core'
import type { PopoverPlacement } from '@umstack/core'
import '@umstack/core/css/popover'
import '@umstack/core/css/button'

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

/**
 * Listens for Escape and outside pointerdown while a controlled overlay is open,
 * since a `popover="manual"` element gets no native light dismiss.
 */
export function controlledDismiss(inside: () => Array<Element | undefined>, requestClose: () => void) {
  let abort: AbortController | undefined
  return (active: boolean) => {
    if (active === (abort !== undefined)) return
    if (!active) {
      abort?.abort()
      abort = undefined
      return
    }
    abort = new AbortController()
    const { signal } = abort
    document.addEventListener('pointerdown', (event) => {
      const target = event.target
      if (target instanceof Node && inside().some((node) => node?.contains(target))) return
      requestClose()
    }, { capture: true, signal })
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && !event.defaultPrevented) requestClose()
    }, { signal })
  }
}

export function Popover(handle: Handle<PopoverProps & { setup?: PopoverSetup }>) {
  const setup = handle.props.setup ?? {}

  let { placement = 'bottom', showArrow, role = 'dialog', disableAnimation } = setup

  let popoverEl: HTMLElement | undefined
  let triggerEl: HTMLButtonElement | undefined
  let current: PopoverProps = {}
  let initialized = false
  let internalOpen = false
  let defaultId = `popover-${handle.id}`
  const dismiss = controlledDismiss(() => [popoverEl, triggerEl], () => {
    if (current.open) current.onOpenChange?.(false)
  })

  function syncTrigger(isOpen: boolean) {
    if (!triggerEl) return
    triggerEl.setAttribute('aria-expanded', String(isOpen))
    if (isOpen) {
      triggerEl.setAttribute('data-open', 'true')
    } else {
      triggerEl.removeAttribute('data-open')
    }
  }

  function commitOpenState() {
    if (!popoverEl) return
    const isOpen = current.open ?? internalOpen
    if (isOpen && !popoverEl.matches(':popover-open')) popoverEl.showPopover()
    if (!isOpen && popoverEl.matches(':popover-open')) popoverEl.hidePopover()
    syncTrigger(isOpen)
    dismiss(current.open === true)
  }

  const triggerRef = ref((node: HTMLButtonElement, signal: AbortSignal) => {
    triggerEl = node
    node.addEventListener('click', (event: Event) => {
      if (current.open === undefined) return
      event.preventDefault()
      current.onOpenChange?.(!current.open)
    }, { signal })
    signal.addEventListener('abort', () => {
      syncTrigger(false)
      triggerEl = undefined
    }, { once: true })
    handle.queueTask(commitOpenState)
  })

  const popoverRef = ref((node: HTMLElement, signal: AbortSignal) => {
    popoverEl = node
    node.addEventListener('toggle', (event: Event) => {
      let nextState =
        'newState' in event
          ? (event as Event & { newState?: string }).newState
          : node.matches(':popover-open') ? 'open' : 'closed'
      internalOpen = nextState === 'open'
      syncTrigger(internalOpen)
      current.onOpenChange?.(internalOpen)
    }, { signal })
    signal.addEventListener('abort', () => {
      dismiss(false)
      if (node.matches(':popover-open')) node.hidePopover()
      syncTrigger(false)
      popoverEl = undefined
    }, { once: true })
    handle.queueTask(commitOpenState)
  })

  return () => {
    const props = handle.props

    current = props
    const { id: propsId, open, trigger, class: className, children } = props
    if (!initialized) {
      internalOpen = props.defaultOpen ?? false
      initialized = true
    }
    if (open !== undefined) internalOpen = open
    const resolvedId = propsId ?? defaultId
    const controlled = open !== undefined
    handle.queueTask(commitOpenState)

    return (
      <>
        {trigger && (
          <button
            type="button"
            class="popover-trigger btn"
            data-variant="flat"
            data-color="default"
            popovertarget={!controlled ? resolvedId : undefined}
            aria-controls={resolvedId}
            aria-haspopup={role as 'dialog' | 'menu' | 'listbox' | 'tree' | 'true'}
            aria-expanded={open ?? internalOpen}
            mix={[triggerRef]}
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
          mix={[popoverRef]}
        >
          {showArrow && <span class="popover-arrow" aria-hidden="true" />}
          {children}
        </div>
      </>
    )
  }
}
