import '@umstack/core/css/menu'
import { clickOnActivationKey, cls } from '@umstack/core'
import { useId, type ReactNode, type Ref, type MouseEventHandler } from 'react'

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
      aria-disabled={disabled || undefined}
      tabIndex={disabled ? -1 : 0}
      data-active={active ? 'true' : undefined}
      data-selected={selected ? 'true' : undefined}
      data-disabled={disabled ? 'true' : undefined}
      data-danger={danger ? 'true' : undefined}
      onClick={disabled ? undefined : onClick}
      onKeyDown={disabled ? undefined : clickOnActivationKey}
    >
      {icon && <span className="menu-item-icon" aria-hidden="true">{icon}</span>}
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
  const titleId = useId()
  return (
    <div
      className={cls('menu-section', className)}
      role="group"
      aria-labelledby={title ? titleId : undefined}
    >
      {title && <div id={titleId} className="menu-section-title">{title}</div>}
      {children}
    </div>
  )
}

export function MenuDivider() {
  return <hr className="menu-divider" />
}
