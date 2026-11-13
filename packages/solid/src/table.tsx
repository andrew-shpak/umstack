import '@umstack/core/css/table'
import { cls } from '@umstack/core'
import type { TableLayout } from '@umstack/core'
import { splitProps, type ParentProps, type JSX } from 'solid-js'

export interface TableProps extends ParentProps {
  'aria-label'?: string
  'aria-labelledby'?: string
  'aria-describedby'?: string
  striped?: boolean
  compact?: boolean
  stickyHeader?: boolean
  layout?: TableLayout
  class?: string
}

export function Table(props: TableProps) {
  const [local, others] = splitProps(props, [
    'striped', 'compact', 'stickyHeader', 'layout', 'class', 'children',
    'aria-label', 'aria-labelledby', 'aria-describedby',
  ])

  return (
    <div
      class={cls('table-root', local.class)}
      data-striped={local.striped ? 'true' : undefined}
      data-compact={local.compact ? 'true' : undefined}
      data-sticky-header={local.stickyHeader ? 'true' : undefined}
      {...others}
    >
      <div class="table-wrapper">
        <table aria-label={local['aria-label']} aria-labelledby={local['aria-labelledby']} aria-describedby={local['aria-describedby']} class="table" data-layout={local.layout}>
          {local.children}
        </table>
      </div>
    </div>
  )
}

export interface TableHeaderProps extends ParentProps {
  class?: string
}

export function TableHeader(props: TableHeaderProps) {
  const [local, others] = splitProps(props, ['class', 'children'])
  return (
    <thead class={cls('table-header', local.class)} {...others}>
      {local.children}
    </thead>
  )
}

export interface TableColumnProps extends ParentProps {
  pinned?: 'left' | 'right'
  sortable?: boolean
  sortDirection?: 'asc' | 'desc'
  width?: string | number
  colSpan?: number
  class?: string
}

export function TableColumn(props: TableColumnProps) {
  const [local, others] = splitProps(props, [
    'pinned', 'sortable', 'sortDirection', 'width', 'colSpan', 'class', 'children',
  ])

  const style = (): JSX.CSSProperties | undefined => {
    if (local.width === undefined) return undefined
    return { width: typeof local.width === 'number' ? `${local.width}px` : local.width }
  }

  return (
    <th
      class={cls('table-column-header', local.class)}
      scope="col"
      colSpan={local.colSpan}
      style={style()}
      data-pinned={local.pinned}
      data-sortable={local.sortable ? '' : undefined}
      data-sort-direction={local.sortDirection}
      {...others}
    >
      {local.children}
    </th>
  )
}

export interface TableBodyProps extends ParentProps {
  emptyContent?: JSX.Element
  colSpan?: number
  class?: string
}

export function TableBody(props: TableBodyProps) {
  const [local, others] = splitProps(props, ['emptyContent', 'colSpan', 'class', 'children'])

  return (
    <tbody class={cls('table-body', local.class)} {...others}>
      {local.children ? (
        local.children
      ) : local.emptyContent ? (
        <tr class="table-row table-empty-row">
          <td class="table-cell table-empty" colSpan={local.colSpan ?? 1}>
            {local.emptyContent}
          </td>
        </tr>
      ) : null}
    </tbody>
  )
}

export interface TableRowProps extends ParentProps {
  selected?: boolean
  disabled?: boolean
  class?: string
}

export function TableRow(props: TableRowProps) {
  const [local, others] = splitProps(props, ['selected', 'disabled', 'class', 'children'])

  return (
    <tr
      class={cls('table-row', local.class)}
      data-selected={local.selected ? 'true' : undefined}
      data-disabled={local.disabled ? 'true' : undefined}
      {...others}
    >
      {local.children}
    </tr>
  )
}

export interface TableCellProps extends ParentProps {
  pinned?: 'left' | 'right'
  colSpan?: number
  class?: string
}

export function TableCell(props: TableCellProps) {
  const [local, others] = splitProps(props, ['pinned', 'colSpan', 'class', 'children'])

  return (
    <td
      class={cls('table-cell', local.class)}
      colSpan={local.colSpan}
      data-pinned={local.pinned}
      {...others}
    >
      {local.children}
    </td>
  )
}

export interface TableFooterProps extends ParentProps {
  class?: string
}

export function TableFooter(props: TableFooterProps) {
  const [local, others] = splitProps(props, ['class', 'children'])
  return (
    <div class={cls('table-footer', local.class)} {...others}>
      {local.children}
    </div>
  )
}
