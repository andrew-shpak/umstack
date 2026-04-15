import { test, expect } from '@playwright/test'
import { TextareaPage } from './pages/textarea'

test.describe('Textarea', () => {
  let textarea: TextareaPage

  test.beforeEach(async ({ page }) => {
    textarea = new TextareaPage(page)
    await textarea.goto()
  })

  test('renders all textarea variants', async () => {
    await expect(textarea.textareas.first()).toBeVisible()
    await expect(textarea.textareas).toHaveCount(10)
  })

  test('typing into bordered textarea updates value', async () => {
    await textarea.fillBordered('hello world')
    await expect(textarea.borderedTextarea).toHaveValue('hello world')
  })

  test('bordered textarea has correct variant attribute', async () => {
    const wrapper = textarea.preview.locator('um-textarea[variant="bordered"]').first().locator('.textarea-wrapper')
    await expect(wrapper).toHaveAttribute('data-variant', 'bordered')
  })
})
