import { describe, it, expect, beforeAll } from 'vitest'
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
  if (!customElements.get('um-table')) {
    customElements.define('um-table', UmTable)
    customElements.define('um-table-header', UmTableHeader)
    customElements.define('um-table-column', UmTableColumn)
    customElements.define('um-table-body', UmTableBody)
    customElements.define('um-table-row', UmTableRow)
    customElements.define('um-table-cell', UmTableCell)
    customElements.define('um-table-footer', UmTableFooter)
  }
})

describe('UmTable', () => {
  it('renders table-root wrapper with table inside', () => {
    const el = document.createElement('um-table') as UmTable
    document.body.appendChild(el)

    const root = el.querySelector('.table-root')
    expect(root).toBeTruthy()

    const wrapper = el.querySelector('.table-wrapper')
    expect(wrapper).toBeTruthy()

    const table = el.querySelector('.table')
    expect(table).toBeTruthy()
    expect(table!.tagName).toBe('TABLE')

    el.remove()
  })

  it('sets striped attribute', () => {
    const el = document.createElement('um-table') as UmTable
    el.setAttribute('striped', '')
    document.body.appendChild(el)

    const root = el.querySelector('.table-root') as HTMLElement
    expect(root.dataset.striped).toBe('true')

    el.remove()
  })

  it('sets compact attribute', () => {
    const el = document.createElement('um-table') as UmTable
    el.setAttribute('compact', '')
    document.body.appendChild(el)

    const root = el.querySelector('.table-root') as HTMLElement
    expect(root.dataset.compact).toBe('true')

    el.remove()
  })

  it('sets sticky-header attribute', () => {
    const el = document.createElement('um-table') as UmTable
    el.setAttribute('sticky-header', '')
    document.body.appendChild(el)

    const root = el.querySelector('.table-root') as HTMLElement
    expect(root.dataset.stickyHeader).toBe('true')

    el.remove()
  })

  it('sets layout attribute on table', () => {
    const el = document.createElement('um-table') as UmTable
    el.setAttribute('layout', 'fixed')
    document.body.appendChild(el)

    const table = el.querySelector('.table') as HTMLElement
    expect(table.dataset.layout).toBe('fixed')

    el.remove()
  })
})

describe('UmTableHeader', () => {
  it('renders thead element', () => {
    const el = document.createElement('um-table-header') as UmTableHeader
    document.body.appendChild(el)

    const thead = el.querySelector('.table-header')
    expect(thead).toBeTruthy()
    expect(thead!.tagName).toBe('THEAD')

    el.remove()
  })
})

describe('UmTableColumn', () => {
  it('renders th element', () => {
    const el = document.createElement('um-table-column') as UmTableColumn
    el.textContent = 'Name'
    document.body.appendChild(el)

    const th = el.querySelector('.table-column-header')
    expect(th).toBeTruthy()
    expect(th!.tagName).toBe('TH')
    expect(th!.textContent).toBe('Name')

    el.remove()
  })

  it('sets pinned attribute', () => {
    const el = document.createElement('um-table-column') as UmTableColumn
    el.setAttribute('pinned', 'left')
    document.body.appendChild(el)

    const th = el.querySelector('.table-column-header') as HTMLElement
    expect(th.dataset.pinned).toBe('left')

    el.remove()
  })

  it('sets sortable attribute', () => {
    const el = document.createElement('um-table-column') as UmTableColumn
    el.setAttribute('sortable', '')
    document.body.appendChild(el)

    const th = el.querySelector('.table-column-header') as HTMLElement
    expect(th.dataset.sortable).toBe('')

    el.remove()
  })

  it('sets sort-direction attribute', () => {
    const el = document.createElement('um-table-column') as UmTableColumn
    el.setAttribute('sort-direction', 'asc')
    document.body.appendChild(el)

    const th = el.querySelector('.table-column-header') as HTMLElement
    expect(th.dataset.sortDirection).toBe('asc')

    el.remove()
  })

  it('sets width style', () => {
    const el = document.createElement('um-table-column') as UmTableColumn
    el.setAttribute('width', '200px')
    document.body.appendChild(el)

    const th = el.querySelector('.table-column-header') as HTMLElement
    expect(th.style.width).toBe('200px')

    el.remove()
  })
})

describe('UmTableBody', () => {
  it('renders tbody element', () => {
    const el = document.createElement('um-table-body') as UmTableBody
    document.body.appendChild(el)

    const tbody = el.querySelector('.table-body')
    expect(tbody).toBeTruthy()
    expect(tbody!.tagName).toBe('TBODY')

    el.remove()
  })

  it('renders empty content when no children', () => {
    const el = document.createElement('um-table-body') as UmTableBody
    el.setAttribute('empty-content', 'No data available')
    el.setAttribute('col-span', '3')
    document.body.appendChild(el)

    const emptyCell = el.querySelector('.table-empty')
    expect(emptyCell).toBeTruthy()
    expect(emptyCell!.textContent).toBe('No data available')
    expect((emptyCell as HTMLTableCellElement).colSpan).toBe(3)

    el.remove()
  })
})

describe('UmTableRow', () => {
  it('renders tr element', () => {
    const el = document.createElement('um-table-row') as UmTableRow
    document.body.appendChild(el)

    const tr = el.querySelector('.table-row')
    expect(tr).toBeTruthy()
    expect(tr!.tagName).toBe('TR')

    el.remove()
  })

  it('sets selected attribute', () => {
    const el = document.createElement('um-table-row') as UmTableRow
    el.setAttribute('selected', '')
    document.body.appendChild(el)

    const tr = el.querySelector('.table-row') as HTMLElement
    expect(tr.dataset.selected).toBe('true')

    el.remove()
  })

  it('sets disabled attribute', () => {
    const el = document.createElement('um-table-row') as UmTableRow
    el.setAttribute('disabled', '')
    document.body.appendChild(el)

    const tr = el.querySelector('.table-row') as HTMLElement
    expect(tr.dataset.disabled).toBe('true')

    el.remove()
  })
})

describe('UmTableCell', () => {
  it('renders td element', () => {
    const el = document.createElement('um-table-cell') as UmTableCell
    el.textContent = 'Cell content'
    document.body.appendChild(el)

    const td = el.querySelector('.table-cell')
    expect(td).toBeTruthy()
    expect(td!.tagName).toBe('TD')
    expect(td!.textContent).toBe('Cell content')

    el.remove()
  })

  it('sets pinned attribute', () => {
    const el = document.createElement('um-table-cell') as UmTableCell
    el.setAttribute('pinned', 'right')
    document.body.appendChild(el)

    const td = el.querySelector('.table-cell') as HTMLElement
    expect(td.dataset.pinned).toBe('right')

    el.remove()
  })
})

describe('UmTableFooter', () => {
  it('renders footer div', () => {
    const el = document.createElement('um-table-footer') as UmTableFooter
    el.textContent = 'Footer content'
    document.body.appendChild(el)

    const footer = el.querySelector('.table-footer')
    expect(footer).toBeTruthy()
    expect(footer!.textContent).toBe('Footer content')

    el.remove()
  })
})
