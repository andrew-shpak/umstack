import '@umstack/core/css/table'
import { cls } from '@umstack/core'
import type { TableLayout } from '@umstack/core'
import { children, omit, Show, type ParentProps } from 'solid-js'
import type { JSX } from '@solidjs/web'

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
  const others = omit(props,
    'striped', 'compact', 'stickyHeader', 'layout', 'class', 'children',
    'aria-label', 'aria-labelledby', 'aria-describedby'
  )

  return (
    <div
      class={cls('table-root', props.class)}
      data-striped={props.striped ? 'true' : undefined}
      data-compact={props.compact ? 'true' : undefined}
      data-sticky-header={props.stickyHeader ? 'true' : undefined}
      {...others}
    >
      <div class="table-wrapper">
        <table aria-label={props['aria-label']} aria-labelledby={props['aria-labelledby']} aria-describedby={props['aria-describedby']} class="table" data-layout={props.layout}>
          {props.children}
        </table>
      </div>
    </div>
  )
}

export interface TableHeaderProps extends ParentProps {
  class?: string
}

export function TableHeader(props: TableHeaderProps) {
  const others = omit(props, 'class', 'children')
  return (
    <thead class={cls('table-header', props.class)} {...others}>
      {props.children}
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
  const others = omit(props,
    'pinned', 'sortable', 'sortDirection', 'width', 'colSpan', 'class', 'children'
  )

  const style = (): JSX.CSSProperties | undefined => {
    if (props.width === undefined) return undefined
    return { width: typeof props.width === 'number' ? `${props.width}px` : props.width }
  }

  return (
    <th
      class={cls('table-column-header', props.class)}
      scope="col"
      colspan={props.colSpan}
      style={style()}
      data-pinned={props.pinned}
      data-sortable={props.sortable ? '' : undefined}
      data-sort-direction={props.sortDirection}
      {...others}
    >
      {props.children}
    </th>
  )
}

export interface TableBodyProps extends ParentProps {
  emptyContent?: JSX.Element
  colSpan?: number
  class?: string
}

export function TableBody(props: TableBodyProps) {
  const others = omit(props, 'emptyContent', 'colSpan', 'class', 'children')
  // Resolved once: a list of no rows is an empty array or an accessor, and both are truthy.
  const rows = children(() => props.children)
  const isEmpty = () => rows.toArray().every(row => row == null || typeof row === 'boolean' || row === '')

  return (
    <tbody class={cls('table-body', props.class)} {...others}>
      {rows()}
      <Show when={isEmpty() && props.emptyContent}>
        <tr class="table-row table-empty-row">
          <td class="table-cell table-empty" colspan={props.colSpan ?? 1}>
            {props.emptyContent}
          </td>
        </tr>
      </Show>
    </tbody>
  )
}

export interface TableRowProps extends ParentProps {
  selected?: boolean
  disabled?: boolean
  class?: string
}

export function TableRow(props: TableRowProps) {
  const others = omit(props, 'selected', 'disabled', 'class', 'children')

  return (
    <tr
      class={cls('table-row', props.class)}
      data-selected={props.selected ? 'true' : undefined}
      data-disabled={props.disabled ? 'true' : undefined}
      {...others}
    >
      {props.children}
    </tr>
  )
}

export interface TableCellProps extends ParentProps {
  pinned?: 'left' | 'right'
  colSpan?: number
  class?: string
}

export function TableCell(props: TableCellProps) {
  const others = omit(props, 'pinned', 'colSpan', 'class', 'children')

  return (
    <td
      class={cls('table-cell', props.class)}
      colspan={props.colSpan}
      data-pinned={props.pinned}
      {...others}
    >
      {props.children}
    </td>
  )
}

export interface TableFooterProps extends ParentProps {
  class?: string
}

export function TableFooter(props: TableFooterProps) {
  const others = omit(props, 'class', 'children')
  return (
    <div class={cls('table-footer', props.class)} {...others}>
      {props.children}
    </div>
  )
}
