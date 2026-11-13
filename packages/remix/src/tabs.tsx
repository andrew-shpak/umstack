import { on, ref } from '@remix-run/component'
import type { Handle, RemixNode } from '@remix-run/component'
import { cls } from '@umstack/core'
import type { TabsVariant, SemanticColor, Size, Radius } from '@umstack/core'
import '@umstack/core/css/tabs'

export interface TabsSetup {
  variant?: TabsVariant
  color?: SemanticColor
  size?: Size
  radius?: Radius
  fullWidth?: boolean
  /** Arrow keys focus tabs; automatic activation also selects them. */
  keyboardActivation?: 'automatic' | 'manual'
}

export interface TabsProps extends TabsSetup {
  selectedKey?: string
  defaultSelectedKey?: string
  onSelectionChange?: (key: string) => void
  class?: string
  children?: RemixNode
}

export function Tabs(handle: Handle<TabsProps & { setup?: TabsSetup }>) {
  const setup = handle.props.setup ?? {}

  const id = `tabs-${handle.id}`
  let current: TabsProps = {}
  let element: HTMLElement | undefined
  let selectedKey: string | undefined
  let focusedTab: HTMLButtonElement | undefined
  let initialized = false
  const tabs = () => Array.from(element?.querySelectorAll<HTMLButtonElement>('[role="tab"]') ?? [])
    .filter(tab => tab.closest('.tabs') === element)
  const sync = () => {
    if (!element) return
    const items = tabs()
    const enabled = items.filter(tab => !tab.disabled)
    if (!initialized) {
      initialized = true
      selectedKey = current.defaultSelectedKey ?? items.find(tab => tab.dataset.selectedProp === 'true')?.dataset.key
    }
    if (current.selectedKey === undefined && !enabled.some(tab => tab.dataset.key === selectedKey)) {
      selectedKey = enabled[0]?.dataset.key
    }
    const key = current.selectedKey ?? selectedKey
    const selected = enabled.find(tab => tab.dataset.key === key)
    if (current.selectedKey !== undefined) selectedKey = current.selectedKey
    const recoverFocus = focusedTab !== undefined && !enabled.includes(focusedTab)
      && (document.activeElement === focusedTab || document.activeElement === document.body)
    const focusTarget = focusedTab && enabled.includes(focusedTab) ? focusedTab : selected ?? enabled[0]
    if (focusedTab && !enabled.includes(focusedTab)) focusedTab = undefined
    for (const tab of items) {
      const active = tab === selected
      const encodedKey = encodeURIComponent(tab.dataset.key ?? '')
      tab.id = `${id}-tab-${encodedKey}`
      tab.setAttribute('aria-controls', `${id}-panel-${encodedKey}`)
      tab.setAttribute('aria-selected', String(active))
      if (active) tab.dataset.selected = 'true'
      else delete tab.dataset.selected
      tab.tabIndex = tab === focusTarget ? 0 : -1
    }
    for (const panel of element.querySelectorAll<HTMLElement>('[role="tabpanel"]')) {
      if (panel.closest('.tabs') !== element) continue
      panel.hidden = !selected || panel.dataset.key !== key
      if (panel.hidden) panel.dataset.hidden = 'true'
      else delete panel.dataset.hidden
      const encodedKey = encodeURIComponent(panel.dataset.key ?? '')
      panel.id = `${id}-panel-${encodedKey}`
      panel.setAttribute('aria-labelledby', `${id}-tab-${encodedKey}`)
    }
    for (const cursor of element.querySelectorAll<HTMLElement>('.tab-cursor')) {
      if (cursor.closest('.tabs') !== element) continue
      const visible = selected?.closest('[role="tablist"]') === cursor.parentElement
        && current.variant !== 'underlined'
      cursor.hidden = !visible
      if (!visible || !selected) continue
      cursor.style.left = `${selected.offsetLeft}px`
      cursor.style.top = `${selected.offsetTop}px`
      cursor.style.width = `${selected.offsetWidth}px`
      cursor.style.height = `${selected.offsetHeight}px`
      cursor.dataset.animated = 'true'
    }
    if (recoverFocus) focusTarget?.focus()
  }
  const select = (tab: HTMLButtonElement) => {
    const key = tab.dataset.key
    if (tab.disabled || key === undefined || key === (current.selectedKey ?? selectedKey)) return
    if (current.selectedKey === undefined) selectedKey = key
    sync()
    current.onSelectionChange?.(key)
    handle.update()
  }
  const targetTab = (event: Event) => {
    const tab = (event.target as Element | null)?.closest?.<HTMLButtonElement>('[role="tab"]')
    return tab?.closest('.tabs') === element ? tab : undefined
  }
  const mix = [
    ref((node: HTMLElement, signal) => {
      element = node
      sync()
      const observer = new MutationObserver(sync)
      observer.observe(node, { childList: true, subtree: true, attributes: true,
        attributeFilter: ['data-key', 'disabled', 'data-selected-prop'] })
      const resize = typeof ResizeObserver === 'undefined' ? undefined : new ResizeObserver(sync)
      resize?.observe(node)
      signal.addEventListener('abort', () => { observer.disconnect(); resize?.disconnect(); element = undefined; focusedTab = undefined }, { once: true })
    }),
    on<HTMLElement, 'focusin'>('focusin', event => {
      const tab = targetTab(event)
      if (!tab || tab.disabled) return
      focusedTab = tab
      sync()
    }),
    on<HTMLElement, 'focusout'>('focusout', event => {
      if (!(event.relatedTarget instanceof Node) || !element?.contains(event.relatedTarget)) {
        focusedTab = undefined
        handle.queueTask(sync)
      }
    }),
    on<HTMLElement, 'click'>('click', event => {
      if (event.defaultPrevented) return
      const tab = targetTab(event)
      if (tab) select(tab)
    }),
    on<HTMLElement, 'keydown'>('keydown', event => {
      if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return
      const tab = targetTab(event)
      if (!tab || tab.disabled) return
      const list = tab.closest<HTMLElement>('[role="tablist"]')
      const items = tabs().filter(item => !item.disabled && item.closest('[role="tablist"]') === list)
      const index = items.indexOf(tab)
      const vertical = list?.getAttribute('aria-orientation') === 'vertical'
      const rtl = !vertical && list && getComputedStyle(list).direction === 'rtl'
      let next: number | undefined
      if (event.key === (vertical ? 'ArrowDown' : rtl ? 'ArrowLeft' : 'ArrowRight')) next = (index + 1) % items.length
      else if (event.key === (vertical ? 'ArrowUp' : rtl ? 'ArrowRight' : 'ArrowLeft')) next = (index + items.length - 1) % items.length
      else if (event.key === 'Home') next = 0
      else if (event.key === 'End') next = items.length - 1
      if (next === undefined || !items[next]) return
      event.preventDefault()
      items[next].focus()
      if (current.keyboardActivation !== 'manual') select(items[next])
    }),
  ]

  return () => {
    const props = handle.props

    current = { ...setup, ...props }
    const { variant, color, size, radius, fullWidth, class: className, children } = current
    handle.queueTask(sync)
    return (
      <div
        class={cls('tabs', className)}
        data-variant={variant}
        data-color={color}
        data-size={size}
        data-radius={radius}
        {...(fullWidth ? { 'data-full-width': '' } : {})}
        mix={mix}
      >
        {children}
      </div>
    )
  }
}

export interface TabListSetup {
  vertical?: boolean
}

export interface TabListProps extends TabListSetup {
  ariaLabel?: string
  class?: string
  children?: RemixNode
}

export function TabList(handle: Handle<TabListProps & { setup?: TabListSetup }>) {
  const setup = handle.props.setup ?? {}

  return () => {
    const { vertical = setup.vertical, ariaLabel, class: className, children } = handle.props
    return (
    <div
      class={cls('tabs-list', className)}
      role="tablist"
      aria-label={ariaLabel}
      aria-orientation={vertical ? 'vertical' : 'horizontal'}
      {...(vertical ? { 'data-vertical': '' } : {})}
    >
      <span class="tab-cursor" aria-hidden="true" />
      {children}
    </div>
  )
  }
}

export interface TabSetup {}

export interface TabProps {
  id: string
  selected?: boolean
  disabled?: boolean
  class?: string
  children?: RemixNode
}

export function Tab(handle: Handle<TabProps & { setup?: TabSetup }>) {
  const _setup = handle.props.setup ?? {}

  return () => {
    const { id, selected, disabled, class: className, children } = handle.props
    return (
    <button
      type="button"
      class={cls('tab', className)}
      role="tab"
      id={`tab-${id}`}
      aria-selected={Boolean(selected)}
      aria-controls={`panel-${id}`}
      data-key={id}
      data-selected-prop={String(Boolean(selected))}
      data-selected={selected ? 'true' : undefined}
      data-disabled={disabled ? 'true' : undefined}
      disabled={disabled}
      tabIndex={selected ? 0 : -1}
    >
      {children}
    </button>
  )
  }
}

export interface TabPanelSetup {}

export interface TabPanelProps {
  id: string
  hidden?: boolean
  class?: string
  children?: RemixNode
}

export function TabPanel(handle: Handle<TabPanelProps & { setup?: TabPanelSetup }>) {
  const _setup = handle.props.setup ?? {}

  return () => {
    const { id, hidden, class: className, children } = handle.props
    return (
    <div
      class={cls('tab-panel', className)}
      role="tabpanel"
      id={`panel-${id}`}
      aria-labelledby={`tab-${id}`}
      data-key={id}
      data-hidden={hidden ? 'true' : undefined}
      hidden={hidden}
    >
      {children}
    </div>
  )
  }
}
