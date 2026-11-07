import { test, expect } from '@playwright/test'
import { TablePage } from './pages/table'

test.describe('Table', () => {
  let table: TablePage

  test.beforeEach(async ({ page }) => {
    table = new TablePage(page)
    await table.goto()
  })

  test('renders headers', async () => {
    const count = await table.headers.count()
    expect(count).toBeGreaterThan(0)
  })

  test('renders rows with data', async () => {
    const count = await table.rows.count()
    expect(count).toBeGreaterThan(0)
    await expect(table.cells.first()).toContainText(/.+/)
  })

  test('aligns header columns with body columns and fills the wrapper', async () => {
    const basic = table.section('Basic table')
    const geometry = await basic.locator('.table-root').evaluate((root) => {
      const box = (el: Element) => { const r = el.getBoundingClientRect(); return [Math.round(r.x), Math.round(r.width)] }
      return {
        th: Array.from(root.querySelectorAll('thead th')).map(box),
        td: Array.from(root.querySelector('tbody tr')!.querySelectorAll('td')).map(box),
        table: Math.round(root.querySelector('table')!.getBoundingClientRect().width),
        wrapper: Math.round(root.querySelector('.table-wrapper')!.clientWidth),
      }
    })
    expect(geometry.th.length).toBeGreaterThan(1)
    expect(geometry.td).toEqual(geometry.th)
    const headerRight = geometry.th.at(-1)![0] + geometry.th.at(-1)![1] - geometry.th[0][0]
    expect(headerRight).toBeGreaterThanOrEqual(geometry.wrapper - 2)
  })

  test('exposes table semantics, sort state and a footer outside the grid', async ({ page }) => {
    await page.evaluate(() => {
      const host = document.createElement('div')
      host.id = 'table-fixture'
      host.innerHTML = `<um-table>
        <um-table-header><um-table-row>
          <um-table-column sortable sort-direction="asc">Name</um-table-column>
          <um-table-column>Role</um-table-column>
        </um-table-row></um-table-header>
        <um-table-body><um-table-row><um-table-cell>Alice</um-table-cell><um-table-cell>Admin</um-table-cell></um-table-row></um-table-body>
        <um-table-footer>1 result</um-table-footer>
      </um-table>`
      document.body.append(host)
    })
    const fixture = page.locator('#table-fixture')
    const grid = fixture.getByRole('table')
    await expect(grid.getByRole('columnheader', { name: 'Name' })).toHaveAttribute('aria-sort', 'ascending')
    await expect(grid.getByRole('columnheader', { name: 'Role' })).not.toHaveAttribute('aria-sort')
    await expect(grid.getByRole('row', { name: 'Alice Admin' })).toBeVisible()
    await expect(grid).not.toContainText('1 result')
    await expect(fixture.locator('.table-root > um-table-footer > .table-footer')).toHaveText('1 result')
    await page.evaluate(() => document.querySelector('#table-fixture um-table-column')!.setAttribute('sort-direction', 'desc'))
    await expect(grid.getByRole('columnheader', { name: 'Name' })).toHaveAttribute('aria-sort', 'descending')
  })
})
