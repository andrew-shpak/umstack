import { useState, type DetailsHTMLAttributes, type HTMLAttributes, type ReactNode, type Ref, type ToggleEvent } from 'react'
import { cls } from '@umstack/core'
import type { SidebarNavGroupOptions, SidebarNavOptions } from '@umstack/core'
import '@umstack/core/css/sidebar-nav'

export interface SidebarNavProps extends SidebarNavOptions, HTMLAttributes<HTMLElement> {
  children?: ReactNode
  ref?: Ref<HTMLElement>
}

export function SidebarNav({
  label,
  className,
  children,
  ref,
  'aria-label': ariaLabel,
  ...rest
}: SidebarNavProps) {
  return (
    <nav
      ref={ref}
      {...rest}
      className={cls('sidebar-nav', className)}
      aria-label={ariaLabel ?? label}
    >
      {children}
    </nav>
  )
}

export interface SidebarNavGroupProps
  extends Omit<SidebarNavGroupOptions, 'title'>,
    Omit<DetailsHTMLAttributes<HTMLDetailsElement>, 'title' | 'open'> {
  title: ReactNode
  open?: boolean
  onOpenChange?: (open: boolean) => void
  children?: ReactNode
  ref?: Ref<HTMLDetailsElement>
}

export function SidebarNavGroup({
  title,
  defaultOpen,
  open,
  onOpenChange,
  onToggle,
  className,
  children,
  ref,
  ...rest
}: SidebarNavGroupProps) {
  const isControlled = open !== undefined
  const [internalOpen, setInternalOpen] = useState(Boolean(defaultOpen))
  const resolvedOpen = isControlled ? open : internalOpen

  const handleToggle = (event: ToggleEvent<HTMLDetailsElement>) => {
    onToggle?.(event)
    const next = event.currentTarget.open
    if (!isControlled) setInternalOpen(next)
    onOpenChange?.(next)
  }

  return (
    <details
      ref={ref}
      {...rest}
      className={cls('sidebar-nav-group', className)}
      open={resolvedOpen}
      onToggle={handleToggle}
    >
      <summary className="sidebar-nav-title">{title}</summary>
      <div className="sidebar-nav-items">{children}</div>
    </details>
  )
}
