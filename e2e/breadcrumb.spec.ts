import { test, expect } from '@playwright/test'
import { BreadcrumbPage } from './pages/breadcrumb'

test.describe('Breadcrumbs', () => {
  let breadcrumb: BreadcrumbPage

  test.beforeEach(async ({ page }) => {
    breadcrumb = new BreadcrumbPage(page)
    await breadcrumb.goto()
  })

  test('renders breadcrumb trail', async () => {
    await expect(breadcrumb.nav).toBeVisible()
  })

  test('has correct number of items', async () => {
    await expect(breadcrumb.items).toHaveCount(3)
  })

  test('current item is marked', async () => {
    await expect(breadcrumb.currentItem).toHaveCount(1)
    await expect(breadcrumb.currentItem).toHaveAttribute('aria-current', 'page')
  })
})
