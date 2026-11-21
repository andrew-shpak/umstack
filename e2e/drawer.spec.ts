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

  test('anchors each side drawer to the requested viewport edge', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    for (const placement of ['right', 'left']) {
      await page.getByRole('button', { name: `${placement} drawer` }).click()
      const panel = page.locator(`um-drawer[placement="${placement}"] > dialog`)
      await expect(panel).toBeVisible()
      const distance = await panel.evaluate((node, edge) => {
        const bounds = node.getBoundingClientRect()
        return edge === 'right' ? document.documentElement.clientWidth - bounds.right : bounds.left
      }, placement)
      expect(distance).toBe(0)
      await page.keyboard.press('Escape')
      await expect(panel).toBeHidden()
    }
  })

  test('close button dismisses the drawer and restores focus', async () => {
    await drawer.open()
    await expect(drawer.closeButton).toBeVisible()
    await drawer.close()
    await expect(drawer.dialog).toBeHidden()
    await expect(drawer.trigger).toBeFocused()
  })
})
