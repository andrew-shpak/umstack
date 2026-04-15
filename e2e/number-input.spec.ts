import { test, expect } from '@playwright/test'
import { NumberInputPage } from './pages/number-input'

test.describe('NumberInput', () => {
  let numberInput: NumberInputPage

  test.beforeEach(async ({ page }) => {
    numberInput = new NumberInputPage(page)
    await numberInput.goto()
  })

  test('renders number input wrappers', async () => {
    await expect(numberInput.inputs.first()).toBeVisible()
  })

  test('increment and decrement stepper buttons are visible', async () => {
    await expect(numberInput.incrementBtn).toBeVisible()
    await expect(numberInput.decrementBtn).toBeVisible()
  })

  test('stepper buttons have accessible labels', async () => {
    await expect(numberInput.incrementBtn).toHaveAttribute('aria-label', 'Increase value')
    await expect(numberInput.decrementBtn).toHaveAttribute('aria-label', 'Decrease value')
  })
})
