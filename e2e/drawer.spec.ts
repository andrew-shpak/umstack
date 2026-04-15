import { test, expect } from '@playwright/test'
import { DrawerPage } from './pages/drawer'

test.describe('Drawer', () => {
  let drawer: DrawerPage

  test.beforeEach(async ({ page }) => {
    drawer = new DrawerPage(page)
    await drawer.goto()
  })

  test('drawer is hidden by default', async () => {
    await expect(drawer.dialog).not.toHaveAttribute('open', '')
  })

  test('clicking trigger opens drawer', async () => {
    await drawer.open()
    await expect(drawer.dialog).toHaveAttribute('open', '')
  })

  test('has close button', async () => {
    await drawer.open()
    await expect(drawer.closeButton).toBeVisible()
  })
})
