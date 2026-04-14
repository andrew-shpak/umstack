import { test, expect } from '@playwright/test'
import { TogglePage } from './pages/toggle'

test.describe('Toggle', () => {
  let toggle: TogglePage

  test.beforeEach(async ({ page }) => {
    toggle = new TogglePage(page)
    await toggle.goto()
  })

  test('renders with default Off state', async () => {
    await expect(toggle.button).toHaveText('Off')
  })

  test('toggles to On when clicked', async () => {
    await toggle.toggle()
    await expect(toggle.button).toHaveText('On')
  })

  test('toggles back to Off when clicked twice', async () => {
    await toggle.toggle()
    await expect(toggle.button).toHaveText('On')

    await toggle.toggle()
    await expect(toggle.button).toHaveText('Off')
  })
})
