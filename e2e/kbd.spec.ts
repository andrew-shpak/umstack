import { test, expect } from '@playwright/test'
import { KbdPage } from './pages/kbd'

test.describe('Kbd', () => {
  let kbd: KbdPage

  test.beforeEach(async ({ page }) => {
    kbd = new KbdPage(page)
    await kbd.goto()
  })

  test('renders keyboard key indicators', async () => {
    const count = await kbd.kbdElements.count()
    expect(count).toBeGreaterThanOrEqual(5)
  })
})
