import '@umstack/core/css/menu'
import { cls } from '@umstack/core'
import type { ReactNode, Ref, MouseEventHandler } from 'react'

export interface MenuProps {
  'aria-label'?: string
  'aria-labelledby'?: string
  'aria-describedby'?: string
  className?: string
  children?: ReactNode
  ref?: Ref<HTMLDivElement>
}

export function Menu({
  'aria-label': ariaLabel,
  'aria-labelledby': ariaLabelledby,
  'aria-describedby': ariaDescribedby,
  className,
  children,
  ref,
}: MenuProps) {
  return (
    <div
      aria-label={ariaLabel}
      aria-labelledby={ariaLabelledby}
      aria-describedby={ariaDescribedby}
      ref={ref}
      className={cls('menu', className)}
      role="menu"
    >
      {children}
    </div>
  )
}

export interface MenuItemProps {
  icon?: ReactNode
  shortcut?: string
  description?: ReactNode
  active?: boolean
  selected?: boolean
  disabled?: boolean
  danger?: boolean
  className?: string
  children?: ReactNode
  ref?: Ref<HTMLDivElement>
  onClick?: MouseEventHandler<HTMLDivElement>
}

export function MenuItem({
  icon,
  shortcut,
  description,
  active,
  selected,
  disabled,
  danger,
  className,
  children,
  ref,
  onClick,
}: MenuItemProps) {
  return (
    <div
      ref={ref}
      className={cls('menu-item', className)}
      role="menuitem"
      tabIndex={disabled ? -1 : 0}
      data-active={active ? 'true' : undefined}
      data-selected={selected ? 'true' : undefined}
      data-disabled={disabled ? 'true' : undefined}
      data-danger={danger ? 'true' : undefined}
      onClick={onClick}
    >
      {icon && <span className="menu-item-icon">{icon}</span>}
      <span className="menu-item-content">
        {children}
        {description && <span className="menu-item-description">{description}</span>}
      </span>
      {shortcut && <span className="menu-item-shortcut">{shortcut}</span>}
    </div>
  )
}

export interface MenuSectionProps {
  title?: string
  className?: string
  children?: ReactNode
}

export function MenuSection({
  title,
  className,
  children,
}: MenuSectionProps) {
  return (
    <div className={cls('menu-section', className)} role="group">
      {title && <div className="menu-section-title">{title}</div>}
      {children}
    </div>
  )
}

export function MenuDivider() {
  return <hr className="menu-divider" />
}
