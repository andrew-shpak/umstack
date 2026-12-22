import { afterEach, beforeAll, describe, expect, it } from 'vitest'
import {
  UmTable,
  UmTableHeader,
  UmTableColumn,
  UmTableBody,
  UmTableRow,
  UmTableCell,
  UmTableFooter,
} from '../elements/um-table.js'

beforeAll(() => {
  const defs: Array<[string, CustomElementConstructor]> = [
    ['um-table', UmTable], ['um-table-header', UmTableHeader], ['um-table-column', UmTableColumn],
    ['um-table-body', UmTableBody], ['um-table-row', UmTableRow], ['um-table-cell', UmTableCell],
    ['um-table-footer', UmTableFooter],
  ]
  for (const [name, ctor] of defs) if (!customElements.get(name)) customElements.define(name, ctor)
})

afterEach(() => {
  document.body.replaceChildren()
})

function mount(html: string) {
  const host = document.createElement('div')
  host.innerHTML = html
  document.body.append(host)
  return host
}

const TABLE = `<um-table>
  <um-table-header><um-table-row>
    <um-table-column sortable sort-direction="asc">Name</um-table-column>
    <um-table-column sortable>Role</um-table-column>
    <um-table-column>Status</um-table-column>
  </um-table-row></um-table-header>
  <um-table-body>
    <um-table-row><um-table-cell>Alice</um-table-cell><um-table-cell>Admin</um-table-cell><um-table-cell col-span="1">Active</um-table-cell></um-table-row>
  </um-table-body>
  <um-table-footer>3 results</um-table-footer>
</um-table>`

describe('UmTable structure', () => {
  it('removes the wrapper elements from table box generation so header and body share columns', () => {
    const host = mount(TABLE)
    for (const tag of ['um-table-header', 'um-table-body', 'um-table-row', 'um-table-column', 'um-table-cell']) {
      for (const el of host.querySelectorAll<HTMLElement>(tag)) {
        expect(el.style.display, tag).toBe('contents')
      }
    }
  })

  it('renders the footer beside the scroll wrapper instead of inside the native table', () => {
    const host = mount(TABLE)
    const footer = host.querySelector('.table-footer')!
    expect(footer.textContent).toBe('3 results')
    expect(footer.closest('table')).toBeNull()
    expect(footer.closest('um-table-footer')!.parentElement).toBe(host.querySelector('.table-root'))
    expect(host.querySelector('.table-root')!.lastElementChild).toBe(footer.parentElement)
  })
})

describe('UmTable reconnection', () => {
  it('does not wrap native parts twice when upgraded elements are moved', () => {
    const host = mount(TABLE)
    const table = host.querySelector('um-table')!
    const other = document.createElement('div')
    document.body.append(other)
    other.append(table)
    host.append(table)
    expect(host.querySelectorAll('table')).toHaveLength(1)
    expect(host.querySelectorAll('thead')).toHaveLength(1)
    expect(host.querySelectorAll('tbody')).toHaveLength(1)
    expect(host.querySelectorAll('tr')).toHaveLength(2)
    expect(host.querySelectorAll('th')).toHaveLength(3)
    expect(host.querySelectorAll('td')).toHaveLength(3)
    expect(host.querySelectorAll('.table-footer')).toHaveLength(1)
    expect(host.querySelector('th th, td td, tr tr, thead thead, tbody tbody')).toBeNull()
  })
})

describe('UmTableColumn sorting accessibility', () => {
  it('exposes aria-sort for sortable columns and follows dynamic changes', () => {
    const host = mount(TABLE)
    const [name, role, status] = Array.from(host.querySelectorAll('th')) as [HTMLTableCellElement, HTMLTableCellElement, HTMLTableCellElement]
    expect(name.getAttribute('aria-sort')).toBe('ascending')
    expect(role.getAttribute('aria-sort')).toBe('none')
    expect(status.hasAttribute('aria-sort')).toBe(false)

    const nameHost = host.querySelectorAll('um-table-column')[0]!
    nameHost.setAttribute('sort-direction', 'desc')
    expect(name.getAttribute('aria-sort')).toBe('descending')
    nameHost.removeAttribute('sort-direction')
    expect(name.getAttribute('aria-sort')).toBe('none')
    nameHost.removeAttribute('sortable')
    expect(name.hasAttribute('aria-sort')).toBe(false)
  })
})

describe('UmTableCell dynamic attributes', () => {
  it('resets colspan when col-span is removed', () => {
    const host = mount(TABLE)
    const cellHost = host.querySelectorAll('um-table-cell')[2]!
    const td = cellHost.querySelector('td')!
    cellHost.setAttribute('col-span', '3')
    expect(td.colSpan).toBe(3)
    cellHost.removeAttribute('col-span')
    expect(td.colSpan).toBe(1)
    expect(td.hasAttribute('colspan')).toBe(false)
  })
})
