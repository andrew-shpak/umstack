import { test, expect } from '@playwright/test'
import { SwitchPage } from './pages/switch-page'

test.describe('Switch', () => {
  let switchPage: SwitchPage

  test.beforeEach(async ({ page }) => {
    switchPage = new SwitchPage(page)
    await switchPage.goto()
  })

  test('renders unchecked by default', async () => {
    await expect(switchPage.defaultSwitch).not.toBeChecked()
  })

  test('clicking toggles the switch', async () => {
    await expect(switchPage.defaultSwitch).not.toBeChecked()
    await switchPage.toggleDefault()
    await expect(switchPage.defaultSwitch).toBeChecked()
  })

  test('disabled switch cannot be toggled', async () => {
    await expect(switchPage.disabledSwitch).toBeDisabled()
    await expect(switchPage.disabledSwitch).toBeChecked()
    await switchPage.disabledSwitch.evaluate((node: HTMLInputElement) => node.click())
    await expect(switchPage.disabledSwitch).toBeChecked()
  })
})
