import { test, expect } from '@playwright/test'
import { LinkPage } from './pages/link'

test.describe('Link', () => {
  let link: LinkPage

  test.beforeEach(async ({ page }) => {
    link = new LinkPage(page)
    await link.goto()
  })

  test('renders links', async () => {
    await expect(link.links.first()).toBeVisible()
  })

  test('primary link has data-color primary', async () => {
    await expect(link.primaryLink).toHaveAttribute('data-color', 'primary')
  })

  test('links have href attribute', async () => {
    await expect(link.primaryLink).toHaveAttribute('href', '#')
  })
})
