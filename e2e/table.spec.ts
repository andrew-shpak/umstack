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
})
