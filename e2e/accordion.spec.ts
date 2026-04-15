import { test, expect } from '@playwright/test'
import { AccordionPage } from './pages/accordion'

test.describe('Accordion', () => {
  let accordion: AccordionPage

  test.beforeEach(async ({ page }) => {
    accordion = new AccordionPage(page)
    await accordion.goto()
  })

  test('renders accordion items', async () => {
    await expect(accordion.items).toHaveCount(3)
  })

  test('clicking item expands its content', async () => {
    await accordion.toggleItem(0)
    await expect(accordion.firstItem).toHaveAttribute('open', '')
    await expect(accordion.firstContent).toBeVisible()
  })

  test('content is hidden when collapsed', async () => {
    await expect(accordion.firstItem).not.toHaveAttribute('open', '')
  })
})
