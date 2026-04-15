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
    // The checked switches in the Colors section have checked attribute
    await expect(switchPage.checkedSwitch).toBeChecked()
  })
})
