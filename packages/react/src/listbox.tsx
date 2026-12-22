import '@umstack/core/css/listbox'
import { clickOnActivationKey, cls } from '@umstack/core'
import type { SelectionMode } from '@umstack/core'
import { useId, type ReactNode, type Ref, type MouseEventHandler } from 'react'

export interface ListboxProps {
  'aria-label'?: string
  'aria-labelledby'?: string
  'aria-describedby'?: string
  selectionMode?: SelectionMode
  className?: string
  children?: ReactNode
  ref?: Ref<HTMLDivElement>
}

export function Listbox({
  'aria-label': ariaLabel,
  'aria-labelledby': ariaLabelledby,
  'aria-describedby': ariaDescribedby,
  selectionMode,
  className,
  children,
  ref,
}: ListboxProps) {
  return (
    <div
      aria-label={ariaLabel}
      aria-labelledby={ariaLabelledby}
      aria-describedby={ariaDescribedby}
      ref={ref}
      className={cls('listbox', className)}
      role="listbox"
      aria-multiselectable={selectionMode === 'multiple' || undefined}
    >
      {children}
    </div>
  )
}

export interface ListboxItemProps {
  description?: ReactNode
  startContent?: ReactNode
  endContent?: ReactNode
  selected?: boolean
  active?: boolean
  disabled?: boolean
  className?: string
  children?: ReactNode
  ref?: Ref<HTMLDivElement>
  onClick?: MouseEventHandler<HTMLDivElement>
}

export function ListboxItem({
  description,
  startContent,
  endContent,
  selected,
  active,
  disabled,
  className,
  children,
  ref,
  onClick,
}: ListboxItemProps) {
  return (
    <div
      ref={ref}
      className={cls('listbox-item', className)}
      role="option"
      aria-selected={selected || undefined}
      aria-disabled={disabled || undefined}
      data-selected={selected ? 'true' : undefined}
      data-active={active ? 'true' : undefined}
      data-disabled={disabled ? 'true' : undefined}
      tabIndex={disabled ? -1 : 0}
      onClick={disabled ? undefined : onClick}
      onKeyDown={disabled ? undefined : clickOnActivationKey}
    >
      {startContent && <span className="listbox-item-start">{startContent}</span>}
      <span className="listbox-item-content">
        {children}
        {description && <span className="listbox-item-description">{description}</span>}
      </span>
      {endContent && <span className="listbox-item-end">{endContent}</span>}
    </div>
  )
}

export interface ListboxSectionProps {
  title?: string
  className?: string
  children?: ReactNode
}

export function ListboxSection({
  title,
  className,
  children,
}: ListboxSectionProps) {
  const titleId = useId()
  return (
    <div
      className={cls('listbox-section', className)}
      role="group"
      aria-labelledby={title ? titleId : undefined}
    >
      {title && <div id={titleId} className="listbox-section-title">{title}</div>}
      {children}
    </div>
  )
}
