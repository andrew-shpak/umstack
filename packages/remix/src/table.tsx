import type { Handle, RemixNode } from '@remix-run/component'
import { cls } from '@umstack/core'
import type { TableLayout } from '@umstack/core'
import '@umstack/core/css/table'

export interface TableSetup {
  striped?: boolean
  compact?: boolean
  stickyHeader?: boolean
  layout?: TableLayout
}

export interface TableProps {
  'aria-label'?: string
  'aria-labelledby'?: string
  'aria-describedby'?: string
  class?: string
  children?: RemixNode
}

export function Table(handle: Handle, setup: TableSetup = {}) {
  const { striped, compact, stickyHeader, layout } = setup

  return ({
    'aria-label': ariaLabel,
    'aria-labelledby': ariaLabelledby,
    'aria-describedby': ariaDescribedby, class: className, children }: TableProps) => (
    <div
      class={cls('table-root', className)}
      data-striped={striped ? 'true' : undefined}
      data-compact={compact ? 'true' : undefined}
      data-sticky-header={stickyHeader ? 'true' : undefined}
    >
      <div class="table-wrapper">
        <table
        aria-label={ariaLabel}
        aria-labelledby={ariaLabelledby}
        aria-describedby={ariaDescribedby} class="table" data-layout={layout}>
          {children}
        </table>
      </div>
    </div>
  )
}

export interface TableSlotProps {
  class?: string
  children?: RemixNode
}

export function TableHeader(handle: Handle, _setup: {} = {}) {
  return ({ class: className, children }: TableSlotProps) => (
    <thead class={cls('table-header', className)}>{children}</thead>
  )
}

export interface TableColumnSetup {
  pinned?: 'left' | 'right'
  sortable?: boolean
  width?: string | number
}

export interface TableColumnProps {
  class?: string
  sortDirection?: 'asc' | 'desc'
  colSpan?: number
  children?: RemixNode
}

export function TableColumn(handle: Handle, setup: TableColumnSetup = {}) {
  const { pinned, sortable, width } = setup

  return ({ class: className, sortDirection, colSpan, children }: TableColumnProps) => {
    const style = width !== undefined
      ? `width:${typeof width === 'number' ? `${width}px` : width}`
      : undefined

    return (
      <th
        class={cls('table-column-header', className)}
        scope="col"
        colSpan={colSpan}
        style={style}
        data-pinned={pinned}
        data-sortable={sortable ? '' : undefined}
        data-sort-direction={sortDirection}
        aria-sort={sortDirection === 'asc' ? 'ascending' : sortDirection === 'desc' ? 'descending' : sortable ? 'none' : undefined}
      >
        {children}
      </th>
    )
  }
}

export interface TableBodyProps {
  class?: string
  emptyContent?: RemixNode
  colSpan?: number
  children?: RemixNode
}

/** Mapped data arrives as (possibly nested) arrays; an array of nothing is still empty. */
function hasRows(children: RemixNode): boolean {
  if (Array.isArray(children)) return children.some(hasRows)
  return children != null && children !== false && children !== true && children !== ''
}

export function TableBody(handle: Handle, _setup: {} = {}) {
  return ({ class: className, emptyContent, colSpan = 1, children }: TableBodyProps) => (
    <tbody class={cls('table-body', className)}>
      {hasRows(children) ? (
        children
      ) : emptyContent ? (
        <tr class="table-row table-empty-row">
          <td class="table-cell table-empty" colSpan={colSpan}>
            {emptyContent}
          </td>
        </tr>
      ) : null}
    </tbody>
  )
}

export interface TableRowProps {
  class?: string
  selected?: boolean
  disabled?: boolean
  children?: RemixNode
}

export function TableRow(handle: Handle, _setup: {} = {}) {
  return ({ class: className, selected, disabled, children }: TableRowProps) => (
    <tr
      class={cls('table-row', className)}
      data-selected={selected ? 'true' : undefined}
      data-disabled={disabled ? 'true' : undefined}
    >
      {children}
    </tr>
  )
}

export interface TableCellProps {
  class?: string
  pinned?: 'left' | 'right'
  colSpan?: number
  children?: RemixNode
}

export function TableCell(handle: Handle, _setup: {} = {}) {
  return ({ class: className, pinned, colSpan, children }: TableCellProps) => (
    <td
      class={cls('table-cell', className)}
      colSpan={colSpan}
      data-pinned={pinned}
    >
      {children}
    </td>
  )
}

export interface TableFooterProps {
  class?: string
  children?: RemixNode
}

export function TableFooter(handle: Handle, _setup: {} = {}) {
  return ({ class: className, children }: TableFooterProps) => (
    <div class={cls('table-footer', className)}>{children}</div>
  )
}
