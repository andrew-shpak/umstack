import '@umstack/core/css/tabs'
import { cls } from '@umstack/core'
import type { TabsVariant, SemanticColor, Size, Radius } from '@umstack/core'
import {
  omit,
  createContext,
  useContext,
  createSignal,
  createMemo,
  createEffect,
  onSettled,
  untrack,
  type ParentProps,
} from 'solid-js'
import type { JSX } from '@solidjs/web'

interface TabsContextValue {
  selectedKey: () => string | undefined
  tabStopKey: () => string | undefined
  selectTab: (key: string) => void
}

const TabsContext = createContext<TabsContextValue | null>(null)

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
  ref?: JSX.Ref<HTMLDivElement>
}

export function Tabs(props: TabsProps) {
  const others = omit(props,
    'variant', 'color', 'size', 'radius', 'fullWidth',
    'selectedKey', 'defaultSelectedKey', 'onSelectionChange',
    'class', 'children', 'ref'
  )

  const [internalKey, setInternalKey] = createSignal(untrack(() => props.defaultSelectedKey))
  const [enabledKeys, setEnabledKeys] = createSignal<string[] | undefined>(undefined)
  let root: HTMLDivElement | undefined

  const isControlled = () => props.selectedKey !== undefined
  const selectedKey = createMemo(() => {
    const requestedKey = props.selectedKey ?? internalKey()
    const keys = enabledKeys()
    if (!keys || (requestedKey !== undefined && keys.includes(requestedKey))) return requestedKey
    return isControlled() ? undefined : keys[0]
  })
  const tabStopKey = () => selectedKey() ?? enabledKeys()?.[0]

  onSettled(() => {
    const element = root
    if (!element) return
    const sync = () => {
      const keys = Array.from(element.querySelectorAll<HTMLButtonElement>('button.tab[data-key]:not(:disabled)'))
        .filter(tab => tab.closest('.tabs') === element)
        .map(tab => tab.dataset.key!)
      setEnabledKeys(previous => previous?.length === keys.length && previous.every((key, index) => key === keys[index])
        ? previous : keys)
    }
    sync()
    const observer = new MutationObserver(sync)
    observer.observe(element, { childList: true, subtree: true, attributes: true, attributeFilter: ['disabled', 'data-key'] })
    return () => observer.disconnect()
  })
  createEffect(
    () => isControlled() ? internalKey() : selectedKey(),
    key => { setInternalKey(key) },
  )

  const selectTab = (key: string) => {
    if (!isControlled()) setInternalKey(key)
    props.onSelectionChange?.(key)
  }

  const context = { selectedKey, tabStopKey, selectTab }

  return (
    <TabsContext value={context}>
      <div
        ref={node => {
          root = node
          untrack(() => { if (typeof props.ref === 'function') props.ref(node) })
        }}
        class={cls('tabs', props.class)}
        data-variant={props.variant}
        data-color={props.color}
        data-size={props.size}
        data-radius={props.radius}
        {...(props.fullWidth ? { 'data-full-width': '' } : {})}
        {...others}
      >
        {props.children}
      </div>
    </TabsContext>
  )
}

export interface TabListProps extends ParentProps {
  ariaLabel?: string
  class?: string
}

export function TabList(props: TabListProps) {
  const others = omit(props, 'ariaLabel', 'class', 'children')

  return (
    <div class={cls('tabs-list', props.class)} role="tablist" aria-label={props.ariaLabel} {...others}>
      {props.children}
    </div>
  )
}

export interface TabProps extends ParentProps {
  id: string
  disabled?: boolean
  class?: string
}

export function Tab(props: TabProps) {
  const others = omit(props, 'id', 'disabled', 'class', 'children')
  const ctx = useContext(TabsContext)
  let btnRef!: HTMLButtonElement

  const isSelected = () => !props.disabled && ctx?.selectedKey() === props.id

  const handleClick = () => {
    if (!props.disabled) ctx?.selectTab(props.id)
  }

  const handleKeyDown: JSX.EventHandler<HTMLButtonElement, KeyboardEvent> = (e) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft' && e.key !== 'Home' && e.key !== 'End') return
    const tablist = btnRef.closest('[role="tablist"]')
    if (!tablist) return
    const tabs = Array.from(tablist.querySelectorAll<HTMLButtonElement>('button.tab[data-key]:not(:disabled)'))
      .filter(tab => tab.closest('[role="tablist"]') === tablist)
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
      if (!newTab) return
      newTab.focus()
      const key = newTab.dataset.key
      if (key) ctx?.selectTab(key)
    }
  }

  return (
    <button
      type="button"
      ref={btnRef}
      class={cls('tab', props.class)}
      role="tab"
      id={`tab-${props.id}`}
      aria-selected={isSelected() ? 'true' : 'false'}
      aria-controls={`panel-${props.id}`}
      data-key={props.id}
      data-selected={isSelected() ? 'true' : undefined}
      data-disabled={props.disabled ? 'true' : undefined}
      disabled={props.disabled}
      tabindex={!props.disabled && ctx?.tabStopKey() === props.id ? 0 : -1}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      {...others}
    >
      {props.children}
    </button>
  )
}

export interface TabPanelProps extends ParentProps {
  id: string
  class?: string
}

export function TabPanel(props: TabPanelProps) {
  const others = omit(props, 'id', 'class', 'children')
  const ctx = useContext(TabsContext)

  const isHidden = () => ctx?.selectedKey() !== props.id

  return (
    <div
      class={cls('tab-panel', props.class)}
      role="tabpanel"
      id={`panel-${props.id}`}
      aria-labelledby={`tab-${props.id}`}
      hidden={isHidden()}
      data-key={props.id}
      data-hidden={isHidden() ? 'true' : undefined}
      {...others}
    >
      {props.children}
    </div>
  )
}
