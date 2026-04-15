import { test, expect } from '@playwright/test'
import { CodePage } from './pages/code'

test.describe('Code', () => {
  let code: CodePage

  test.beforeEach(async ({ page }) => {
    code = new CodePage(page)
    await code.goto()
  })

  test('renders code elements with text', async () => {
    const count = await code.codeElements.count()
    expect(count).toBeGreaterThan(0)
    await expect(code.codeElements.first()).toContainText('console.log')
  })
})
