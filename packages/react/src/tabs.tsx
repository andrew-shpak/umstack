import '@umstack/core/css/tabs'
import { cls } from '@umstack/core'
import type { TabsVariant, SemanticColor, Size, Radius } from '@umstack/core'
import {
  createContext,
  useContext,
  useState,
  useCallback,
  useRef,
  useEffect,
  type ReactNode,
  type Ref,
} from 'react'

interface TabsContextValue {
  selectedKey: string | undefined
  selectTab: (key: string) => void
  registerTab: (key: string, el: HTMLButtonElement) => void
  unregisterTab: (key: string) => void
  variant?: TabsVariant
}

const TabsContext = createContext<TabsContextValue | null>(null)

export interface TabsProps {
  variant?: TabsVariant
  color?: SemanticColor
  size?: Size
  radius?: Radius
  fullWidth?: boolean
  selectedKey?: string
  defaultSelectedKey?: string
  onSelectionChange?: (key: string) => void
  className?: string
  children?: ReactNode
  ref?: Ref<HTMLDivElement>
}

export function Tabs({
  variant,
  color,
  size,
  radius,
  fullWidth,
  selectedKey: controlledKey,
  defaultSelectedKey,
  onSelectionChange,
  className,
  children,
  ref,
}: TabsProps) {
  const [internalKey, setInternalKey] = useState<string | undefined>(defaultSelectedKey)
  const isControlled = controlledKey !== undefined
  const selectedKey = isControlled ? controlledKey : internalKey

  const tabsRef = useRef<Map<string, HTMLButtonElement>>(new Map())
  const cursorRef = useRef<HTMLSpanElement>(null)
  const rootRef = useRef<HTMLDivElement>(null)

  const selectTab = useCallback(
    (key: string) => {
      if (!isControlled) setInternalKey(key)
      onSelectionChange?.(key)
    },
    [isControlled, onSelectionChange],
  )

  const registerTab = useCallback((key: string, el: HTMLButtonElement) => {
    tabsRef.current.set(key, el)
  }, [])

  const unregisterTab = useCallback((key: string) => {
    tabsRef.current.delete(key)
  }, [])

  // Update cursor position
  useEffect(() => {
    if (variant === 'underlined' || variant === 'light') return
    if (!selectedKey || !cursorRef.current) return
    const tab = tabsRef.current.get(selectedKey)
    if (!tab) return
    cursorRef.current.style.left = `${tab.offsetLeft}px`
    cursorRef.current.style.top = `${tab.offsetTop}px`
    cursorRef.current.style.width = `${tab.offsetWidth}px`
    cursorRef.current.style.height = `${tab.offsetHeight}px`
    requestAnimationFrame(() => cursorRef.current?.setAttribute('data-animated', 'true'))
  }, [selectedKey, variant])

  return (
    <TabsContext.Provider value={{ selectedKey, selectTab, registerTab, unregisterTab, variant }}>
      <div
        ref={(el) => {
          (rootRef as any).current = el
          if (typeof ref === 'function') ref(el)
          else if (ref) (ref as any).current = el
        }}
        className={cls('tabs', className)}
        data-variant={variant}
        data-color={color}
        data-size={size}
        data-radius={radius}
        {...(fullWidth ? { 'data-full-width': '' } : {})}
      >
        {children}
      </div>
    </TabsContext.Provider>
  )
}

export interface TabListProps {
  ariaLabel?: string
  className?: string
  children?: ReactNode
}

export function TabList({ ariaLabel, className, children }: TabListProps) {
  const ctx = useContext(TabsContext)
  const needsCursor = ctx?.variant !== 'underlined' && ctx?.variant !== 'light'

  return (
    <div className={cls('tabs-list', className)} role="tablist" aria-label={ariaLabel}>
      {needsCursor && <span className="tab-cursor" ref={undefined} />}
      {children}
    </div>
  )
}

export interface TabProps {
  id: string
  disabled?: boolean
  className?: string
  children?: ReactNode
}

export function Tab({ id, disabled, className, children }: TabProps) {
  const ctx = useContext(TabsContext)
  const isSelected = ctx?.selectedKey === id
  const btnRef = useRef<HTMLButtonElement>(null)
  const registerTab = ctx?.registerTab
  const unregisterTab = ctx?.unregisterTab

  useEffect(() => {
    if (btnRef.current) registerTab?.(id, btnRef.current)
    return () => unregisterTab?.(id)
  }, [id, registerTab, unregisterTab])

  const handleClick = () => {
    if (!disabled) ctx?.selectTab(id)
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft' && e.key !== 'Home' && e.key !== 'End') return
    const tablist = btnRef.current?.closest('[role="tablist"]')
    if (!tablist) return
    const tabs = Array.from(tablist.querySelectorAll<HTMLButtonElement>('.tab:not([data-disabled="true"])'))
    const currentIndex = tabs.indexOf(btnRef.current!)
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
      className={cls('tab', className)}
      role="tab"
      id={`tab-${id}`}
      aria-selected={isSelected || undefined}
      aria-controls={`panel-${id}`}
      data-key={id}
      data-selected={isSelected ? 'true' : undefined}
      data-disabled={disabled ? 'true' : undefined}
      disabled={disabled}
      tabIndex={isSelected ? 0 : -1}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
    >
      {children}
    </button>
  )
}

export interface TabPanelProps {
  id: string
  className?: string
  children?: ReactNode
}

export function TabPanel({ id, className, children }: TabPanelProps) {
  const ctx = useContext(TabsContext)
  const isHidden = ctx?.selectedKey !== id

  return (
    <div
      className={cls('tab-panel', className)}
      role="tabpanel"
      id={`panel-${id}`}
      aria-labelledby={`tab-${id}`}
      data-key={id}
      data-hidden={isHidden ? 'true' : undefined}
    >
      {children}
    </div>
  )
}
