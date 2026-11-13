import '@umstack/core/css/tabs'
import { cls } from '@umstack/core'
import type { TabsVariant, SemanticColor, Size, Radius } from '@umstack/core'
import {
  splitProps,
  createContext,
  useContext,
  createSignal,
  onMount,
  onCleanup,
  type ParentProps,
  type JSX,
} from 'solid-js'

interface TabsContextValue {
  selectedKey: () => string | undefined
  selectTab: (key: string) => void
  variant?: TabsVariant
  registerTab: (key: string, el: HTMLButtonElement) => void
  unregisterTab: (key: string) => void
}

const TabsContext = createContext<TabsContextValue>()

export interface TabsProps extends ParentProps {
  variant?: TabsVariant
  color?: SemanticColor
  size?: Size
  radius?: Radius
  fullWidth?: boolean
  selectedKey?: string
  defaultSelectedKey?: string
  onSelectionChange?: (key: string) => void
  class?: string
}

export function Tabs(props: TabsProps) {
  const [local, others] = splitProps(props, [
    'variant', 'color', 'size', 'radius', 'fullWidth',
    'selectedKey', 'defaultSelectedKey', 'onSelectionChange',
    'class', 'children',
  ])

  const [internalKey, setInternalKey] = createSignal<string | undefined>(local.defaultSelectedKey)
  const tabs = new Map<string, HTMLButtonElement>()

  const isControlled = () => local.selectedKey !== undefined
  const selectedKey = () => isControlled() ? local.selectedKey : internalKey()

  const selectTab = (key: string) => {
    if (!isControlled()) setInternalKey(key)
    local.onSelectionChange?.(key)
  }

  const registerTab = (key: string, el: HTMLButtonElement) => tabs.set(key, el)
  const unregisterTab = (key: string) => tabs.delete(key)

  return (
    <TabsContext.Provider value={{ selectedKey, selectTab, variant: local.variant, registerTab, unregisterTab }}>
      <div
        class={cls('tabs', local.class)}
        data-variant={local.variant}
        data-color={local.color}
        data-size={local.size}
        data-radius={local.radius}
        {...(local.fullWidth ? { 'data-full-width': '' } : {})}
        {...others}
      >
        {local.children}
      </div>
    </TabsContext.Provider>
  )
}

export interface TabListProps extends ParentProps {
  ariaLabel?: string
  class?: string
}

export function TabList(props: TabListProps) {
  const [local, others] = splitProps(props, ['ariaLabel', 'class', 'children'])

  return (
    <div class={cls('tabs-list', local.class)} role="tablist" aria-label={local.ariaLabel} {...others}>
      {local.children}
    </div>
  )
}

export interface TabProps extends ParentProps {
  id: string
  disabled?: boolean
  class?: string
}

export function Tab(props: TabProps) {
  const [local, others] = splitProps(props, ['id', 'disabled', 'class', 'children'])
  const ctx = useContext(TabsContext)
  let btnRef!: HTMLButtonElement

  onMount(() => {
    ctx?.registerTab(local.id, btnRef)
  })
  onCleanup(() => {
    ctx?.unregisterTab(local.id)
  })

  const isSelected = () => ctx?.selectedKey() === local.id

  const handleClick = () => {
    if (!local.disabled) ctx?.selectTab(local.id)
  }

  const handleKeyDown: JSX.EventHandler<HTMLButtonElement, KeyboardEvent> = (e) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft' && e.key !== 'Home' && e.key !== 'End') return
    const tablist = btnRef.closest('[role="tablist"]')
    if (!tablist) return
    const tabs = Array.from(tablist.querySelectorAll<HTMLButtonElement>('.tab:not([data-disabled="true"])'))
    const currentIndex = tabs.indexOf(btnRef)
    if (currentIndex < 0) return

    let newIndex: number | undefined
    if (e.key === 'ArrowRight') newIndex = (currentIndex + 1) % tabs.length
    else if (e.key === 'ArrowLeft') newIndex = (currentIndex - 1 + tabs.length) % tabs.length
    else if (e.key === 'Home') newIndex = 0
    else if (e.key === 'End') newIndex = tabs.length - 1

    if (newIndex !== undefined) {
      e.preventDefault()
      const newTab = tabs[newIndex]
      newTab.focus()
      const key = newTab.dataset.key
      if (key) ctx?.selectTab(key)
    }
  }

  return (
    <button
      ref={btnRef}
      class={cls('tab', local.class)}
      role="tab"
      id={`tab-${local.id}`}
      aria-selected={isSelected() || undefined}
      aria-controls={`panel-${local.id}`}
      data-key={local.id}
      data-selected={isSelected() ? 'true' : undefined}
      data-disabled={local.disabled ? 'true' : undefined}
      disabled={local.disabled}
      tabIndex={isSelected() ? 0 : -1}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      {...others}
    >
      {local.children}
    </button>
  )
}

export interface TabPanelProps extends ParentProps {
  id: string
  class?: string
}

export function TabPanel(props: TabPanelProps) {
  const [local, others] = splitProps(props, ['id', 'class', 'children'])
  const ctx = useContext(TabsContext)

  const isHidden = () => ctx?.selectedKey() !== local.id

  return (
    <div
      class={cls('tab-panel', local.class)}
      role="tabpanel"
      id={`panel-${local.id}`}
      aria-labelledby={`tab-${local.id}`}
      data-key={local.id}
      data-hidden={isHidden() ? 'true' : undefined}
      {...others}
    >
      {local.children}
    </div>
  )
}
