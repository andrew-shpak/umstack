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
}

export interface TabsProps {
  selectedKey?: string
  defaultSelectedKey?: string
  onSelectionChange?: (key: string) => void
  class?: string
  children?: RemixNode
}

export function Tabs(handle: Handle, setup: TabsSetup = {}) {
  const { variant, color, size, radius, fullWidth } = setup

  return ({ class: className, children }: TabsProps) => (
    <div
      class={cls('tabs', className)}
      data-variant={variant}
      data-color={color}
      data-size={size}
      data-radius={radius}
      {...(fullWidth ? { 'data-full-width': '' } : {})}
    >
      {children}
    </div>
  )
}

export interface TabListSetup {
  vertical?: boolean
}

export interface TabListProps {
  ariaLabel?: string
  class?: string
  children?: RemixNode
}

export function TabList(handle: Handle, setup: TabListSetup = {}) {
  const { vertical } = setup

  return ({ ariaLabel, class: className, children }: TabListProps) => (
    <div
      class={cls('tabs-list', className)}
      role="tablist"
      aria-label={ariaLabel}
      {...(vertical ? { 'data-vertical': '' } : {})}
    >
      {children}
    </div>
  )
}

export interface TabSetup {}

export interface TabProps {
  id: string
  selected?: boolean
  disabled?: boolean
  class?: string
  children?: RemixNode
}

export function Tab(handle: Handle, _setup: TabSetup = {}) {
  return ({ id, selected, disabled, class: className, children }: TabProps) => (
    <button
      class={cls('tab', className)}
      role="tab"
      id={`tab-${id}`}
      aria-selected={selected || undefined}
      aria-controls={`panel-${id}`}
      data-key={id}
      data-selected={selected ? 'true' : undefined}
      data-disabled={disabled ? 'true' : undefined}
      disabled={disabled}
      tabIndex={selected ? 0 : -1}
    >
      {children}
    </button>
  )
}

export interface TabPanelSetup {}

export interface TabPanelProps {
  id: string
  hidden?: boolean
  class?: string
  children?: RemixNode
}

export function TabPanel(handle: Handle, _setup: TabPanelSetup = {}) {
  return ({ id, hidden, class: className, children }: TabPanelProps) => (
    <div
      class={cls('tab-panel', className)}
      role="tabpanel"
      id={`panel-${id}`}
      aria-labelledby={`tab-${id}`}
      data-key={id}
      data-hidden={hidden ? 'true' : undefined}
    >
      {children}
    </div>
  )
}
