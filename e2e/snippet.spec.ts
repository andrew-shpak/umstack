import { test, expect } from '@playwright/test'
import { SnippetPage } from './pages/snippet'

test.describe('Snippet', () => {
  let snippet: SnippetPage

  test.beforeEach(async ({ page }) => {
    snippet = new SnippetPage(page)
    await snippet.goto()
  })

  test('renders snippet with code text', async () => {
    await expect(snippet.snippet.first()).toContainText('pnpm add @umstack/web')
  })

  test('copy button visible', async () => {
    await expect(snippet.copyButton.first()).toBeVisible()
  })
})
