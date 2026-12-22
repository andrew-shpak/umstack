import '@umstack/core/css/table'
import { cls } from '@umstack/core'
import type { TableLayout } from '@umstack/core'
import { Children, type ReactNode, type Ref } from 'react'

export interface TableProps {
  'aria-label'?: string
  'aria-labelledby'?: string
  'aria-describedby'?: string
  striped?: boolean
  compact?: boolean
  stickyHeader?: boolean
  layout?: TableLayout
  className?: string
  children?: ReactNode
  ref?: Ref<HTMLDivElement>
}

export function Table({
  'aria-label': ariaLabel,
  'aria-labelledby': ariaLabelledby,
  'aria-describedby': ariaDescribedby,
  striped,
  compact,
  stickyHeader,
  layout,
  className,
  children,
  ref,
}: TableProps) {
  return (
    <div
      ref={ref}
      className={cls('table-root', className)}
      data-striped={striped ? 'true' : undefined}
      data-compact={compact ? 'true' : undefined}
      data-sticky-header={stickyHeader ? 'true' : undefined}
    >
      <div className="table-wrapper">
        <table
          aria-label={ariaLabel}
          aria-labelledby={ariaLabelledby}
          aria-describedby={ariaDescribedby}
          className="table" data-layout={layout}>
          {children}
        </table>
      </div>
    </div>
  )
}

export interface TableHeaderProps {
  className?: string
  children?: ReactNode
}

export function TableHeader({ className, children }: TableHeaderProps) {
  return <thead className={cls('table-header', className)}>{children}</thead>
}

export interface TableColumnProps {
  pinned?: 'left' | 'right'
  sortable?: boolean
  sortDirection?: 'asc' | 'desc'
  width?: string | number
  colSpan?: number
  className?: string
  children?: ReactNode
}

export function TableColumn({
  pinned,
  sortable,
  sortDirection,
  width,
  colSpan,
  className,
  children,
}: TableColumnProps) {
  const style = width !== undefined
    ? { width: typeof width === 'number' ? `${width}px` : width }
    : undefined

  return (
    <th
      className={cls('table-column-header', className)}
      scope="col"
      colSpan={colSpan}
      style={style}
      data-pinned={pinned}
      data-sortable={sortable ? '' : undefined}
      data-sort-direction={sortDirection}
      aria-sort={sortDirection === 'asc' ? 'ascending' : sortDirection === 'desc' ? 'descending' : undefined}
    >
      {children}
    </th>
  )
}

export interface TableBodyProps {
  emptyContent?: ReactNode
  colSpan?: number
  className?: string
  children?: ReactNode
}

export function TableBody({ emptyContent, colSpan = 1, className, children }: TableBodyProps) {
  // Mapped rows arrive as an array, and an empty array is truthy.
  const hasRows = Children.toArray(children).length > 0
  return (
    <tbody className={cls('table-body', className)}>
      {hasRows ? (
        children
      ) : emptyContent ? (
        <tr className="table-row table-empty-row">
          <td className="table-cell table-empty" colSpan={colSpan}>
            {emptyContent}
          </td>
        </tr>
      ) : null}
    </tbody>
  )
}

export interface TableRowProps {
  selected?: boolean
  disabled?: boolean
  className?: string
  children?: ReactNode
}

export function TableRow({ selected, disabled, className, children }: TableRowProps) {
  return (
    <tr
      className={cls('table-row', className)}
      data-selected={selected ? 'true' : undefined}
      data-disabled={disabled ? 'true' : undefined}
    >
      {children}
    </tr>
  )
}

export interface TableCellProps {
  pinned?: 'left' | 'right'
  colSpan?: number
  className?: string
  children?: ReactNode
}

export function TableCell({ pinned, colSpan, className, children }: TableCellProps) {
  return (
    <td
      className={cls('table-cell', className)}
      colSpan={colSpan}
      data-pinned={pinned}
    >
      {children}
    </td>
  )
}

export interface TableFooterProps {
  className?: string
  children?: ReactNode
}

export function TableFooter({ className, children }: TableFooterProps) {
  return <div className={cls('table-footer', className)}>{children}</div>
}
