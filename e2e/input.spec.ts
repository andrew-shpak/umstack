import { test, expect } from '@playwright/test'
import { InputPage } from './pages/input'

test.describe('Input', () => {
  let input: InputPage

  test.beforeEach(async ({ page }) => {
    input = new InputPage(page)
    await input.goto()
  })

  test('renders bordered input and accepts text', async () => {
    await input.fillBordered('hello world')
    await expect(input.borderedInput).toHaveValue('hello world')
  })

  test('shows error message when errorMessage is set', async () => {
    const errorText = input.errorInput.locator('.input-error')
    await expect(errorText).toHaveText('This field is required')
  })

  test('disabled input cannot be typed into', async () => {
    await expect(input.disabledInput).toBeDisabled()
  })

  test('clear button appears after typing and clears input', async () => {
    await input.fillBordered('some text')
    await expect(input.borderedInput).toHaveValue('some text')

    await input.clearInput()
    await expect(input.borderedInput).toHaveValue('')
  })
})
