import { test, expect } from '@playwright/test'
import { RadioPage } from './pages/radio'

test.describe('Radio', () => {
  let radio: RadioPage

  test.beforeEach(async ({ page }) => {
    radio = new RadioPage(page)
    await radio.goto()
  })

  test('renders radio group with multiple options', async () => {
    const radios = radio.radioGroup.locator('um-radio')
    await expect(radios).toHaveCount(3)
  })

  test('clicking a radio selects it', async () => {
    await radio.selectOption(1)
    await expect(radio.secondRadio).toBeChecked()
  })

  test('only one radio can be selected at a time', async () => {
    await expect(radio.firstRadio).toBeChecked()
    await radio.selectOption(1)
    await expect(radio.secondRadio).toBeChecked()
    await expect(radio.firstRadio).not.toBeChecked()
  })
})
