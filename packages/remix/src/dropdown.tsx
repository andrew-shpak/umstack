import { ref } from '@remix-run/component'
import type { Handle, RemixNode } from '@remix-run/component'
import { cls } from '@umstack/core'
import '@umstack/core/css/dropdown'
import '@umstack/core/css/button'
import { controlledDismiss } from './popover.js'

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

export function Dropdown(handle: Handle<DropdownProps & { setup?: DropdownSetup }>) {
  const setup = handle.props.setup ?? {}

  let { disableAnimation } = setup

  let menuEl: HTMLElement | undefined
  let triggerEl: HTMLButtonElement | undefined
  let nativeOpen = false
  let hasAppliedDefaultOpen = false
  let current: DropdownProps = {}
  let id = `dropdown-${handle.id}`
  let triggerId = `${id}-trigger`
  const dismiss = controlledDismiss(() => [menuEl, triggerEl], () => {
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
    if (!menuEl) return
    if (current.open !== undefined) {
      if (current.open && !menuEl.matches(':popover-open')) menuEl.showPopover()
      if (!current.open && menuEl.matches(':popover-open')) menuEl.hidePopover()
    } else if (current.defaultOpen && !hasAppliedDefaultOpen && !menuEl.matches(':popover-open')) {
      menuEl.showPopover()
    }
    hasAppliedDefaultOpen = true
    const isOpen = current.open ?? menuEl.matches(':popover-open')
    syncTrigger(isOpen)
    dismiss(current.open === true)
  }

  function items(): HTMLElement[] {
    return menuEl ? Array.from(menuEl.querySelectorAll<HTMLElement>('.dropdown-item:not([data-disabled])')) : []
  }

  function focusItem(index: number) {
    const list = items()
    if (list.length === 0) return
    list[(index + list.length) % list.length]!.focus()
  }

  /** Closes the menu (or asks the controller to) and optionally returns focus to the trigger. */
  function close(restoreFocus: boolean) {
    if (current.open !== undefined) current.onOpenChange?.(false)
    else if (menuEl?.matches(':popover-open')) menuEl.hidePopover()
    if (restoreFocus) triggerEl?.focus()
  }

  const triggerRef = ref((node: HTMLButtonElement, signal: AbortSignal) => {
    triggerEl = node
    node.addEventListener('click', (event: Event) => {
      if (current.open === undefined) return
      event.preventDefault()
      current.onOpenChange?.(!current.open)
    }, { signal })
    node.addEventListener('keydown', (event: KeyboardEvent) => {
      if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return
      event.preventDefault()
      if (menuEl?.matches(':popover-open')) focusItem(event.key === 'ArrowDown' ? 0 : -1)
      else if (current.open !== undefined) current.onOpenChange?.(true)
      else menuEl?.showPopover()
    }, { signal })
    signal.addEventListener('abort', () => { triggerEl = undefined }, { once: true })
    handle.queueTask(commitOpenState)
  })

  const menuRef = ref((node: HTMLElement, signal: AbortSignal) => {
    menuEl = node
    node.addEventListener('toggle', (event: Event) => {
      let nextState =
        'newState' in event
          ? (event as Event & { newState?: string }).newState
          : node.matches(':popover-open') ? 'open' : 'closed'
      nativeOpen = nextState === 'open'
      syncTrigger(nativeOpen)
      if (nativeOpen) focusItem(0)
      current.onOpenChange?.(nativeOpen)
    }, { signal })
    node.addEventListener('click', (event: Event) => {
      const item = (event.target as Element | null)?.closest?.('.dropdown-item')
      if (!item || item.hasAttribute('data-disabled')) return
      close(true)
    }, { signal })
    node.addEventListener('keydown', (event: KeyboardEvent) => {
      const list = items()
      const index = list.indexOf(document.activeElement as HTMLElement)
      switch (event.key) {
        case 'ArrowDown': focusItem(index + 1); break
        case 'ArrowUp': focusItem(index < 0 ? -1 : index - 1); break
        case 'Home': focusItem(0); break
        case 'End': focusItem(-1); break
        case 'Escape': close(true); break
        case 'Enter':
        case ' ':
          if (index >= 0) list[index]!.click()
          break
        case 'Tab': close(false); return
        default: return
      }
      event.preventDefault()
      event.stopPropagation()
    }, { signal })
    signal.addEventListener('abort', () => {
      dismiss(false)
      if (node.matches(':popover-open')) node.hidePopover()
      menuEl = undefined
    }, { once: true })
    handle.queueTask(commitOpenState)
  })

  return () => {
    const props = handle.props

    current = props
    const { trigger, open, class: className, children } = props
    let controlled = open !== undefined
    handle.queueTask(commitOpenState)

    return (
      <>
        {trigger && (
          <button
            id={triggerId}
            type="button"
            popovertarget={!controlled ? id : undefined}
            class="dropdown-trigger btn"
            data-variant="flat"
            data-color="default"
            aria-controls={id}
            aria-haspopup="menu"
            aria-expanded={controlled ? Boolean(open) : nativeOpen}
            mix={[triggerRef]}
          >
            {trigger}
          </button>
        )}
        <div
          id={id}
          class={cls('dropdown', className)}
          popover={controlled ? 'manual' : 'auto'}
          role="menu"
          aria-labelledby={trigger ? triggerId : undefined}
          mix={[menuRef]}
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

export function DropdownItem(handle: Handle<DropdownItemProps & { setup?: {} }>) {
  const _setup = handle.props.setup ?? {}

  return () => {
    const { active, disabled, danger, class: className, children } = handle.props
    return (
    <button type="button" disabled={disabled}
      class={cls('dropdown-item', className)}
      role="menuitem"
      aria-disabled={disabled || undefined}
      tabIndex={-1}
      data-active={active ? 'true' : undefined}
      data-disabled={disabled ? 'true' : undefined}
      data-danger={danger ? 'true' : undefined}
    >
      {children}
    </button>
  )
  }
}
