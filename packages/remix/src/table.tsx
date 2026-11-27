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

export function Table(handle: Handle<TableProps & { setup?: TableSetup }>) {
  const setup = handle.props.setup ?? {}

  const { striped, compact, stickyHeader, layout } = setup

  return () => {
    const {
    'aria-label': ariaLabel,
    'aria-labelledby': ariaLabelledby,
    'aria-describedby': ariaDescribedby, class: className, children } = handle.props
    return (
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
          aria-describedby={ariaDescribedby}
          class="table" data-layout={layout}>
          {children}
        </table>
      </div>
    </div>
  )
  }
}

export interface TableSlotProps {
  class?: string
  children?: RemixNode
}

export function TableHeader(handle: Handle<TableSlotProps & { setup?: {} }>) {
  const _setup = handle.props.setup ?? {}

  return () => {
    const { class: className, children } = handle.props
    return (
    <thead class={cls('table-header', className)}>{children}</thead>
  )
  }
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

export function TableColumn(handle: Handle<TableColumnProps & { setup?: TableColumnSetup }>) {
  const setup = handle.props.setup ?? {}

  const { pinned, sortable, width } = setup

  return () => {
    const { class: className, sortDirection, colSpan, children } = handle.props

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

export function TableBody(handle: Handle<TableBodyProps & { setup?: {} }>) {
  const _setup = handle.props.setup ?? {}

  return () => {
    const { class: className, emptyContent, colSpan = 1, children } = handle.props
    return (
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
}

export interface TableRowProps {
  class?: string
  selected?: boolean
  disabled?: boolean
  children?: RemixNode
}

export function TableRow(handle: Handle<TableRowProps & { setup?: {} }>) {
  const _setup = handle.props.setup ?? {}

  return () => {
    const { class: className, selected, disabled, children } = handle.props
    return (
    <tr
      class={cls('table-row', className)}
      data-selected={selected ? 'true' : undefined}
      data-disabled={disabled ? 'true' : undefined}
    >
      {children}
    </tr>
  )
  }
}

export interface TableCellProps {
  class?: string
  pinned?: 'left' | 'right'
  colSpan?: number
  children?: RemixNode
}

export function TableCell(handle: Handle<TableCellProps & { setup?: {} }>) {
  const _setup = handle.props.setup ?? {}

  return () => {
    const { class: className, pinned, colSpan, children } = handle.props
    return (
    <td
      class={cls('table-cell', className)}
      colSpan={colSpan}
      data-pinned={pinned}
    >
      {children}
    </td>
  )
  }
}

export interface TableFooterProps {
  class?: string
  children?: RemixNode
}

export function TableFooter(handle: Handle<TableFooterProps & { setup?: {} }>) {
  const _setup = handle.props.setup ?? {}

  return () => {
    const { class: className, children } = handle.props
    return (
    <div class={cls('table-footer', className)}>{children}</div>
  )
  }
}
