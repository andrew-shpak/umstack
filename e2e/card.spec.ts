import { test, expect } from '@playwright/test'
import { CardPage } from './pages/card'

test.describe('Card', () => {
  let card: CardPage

  test.beforeEach(async ({ page }) => {
    card = new CardPage(page)
    await card.goto()
  })

  test('renders card with header/body/footer sections', async () => {
    await expect(card.cardHeader).toBeVisible()
    await expect(card.cardHeader).toHaveText('Card Title')

    await expect(card.cardBody).toBeVisible()
    await expect(card.cardBody).toContainText('card body with some content')

    await expect(card.cardFooter).toBeVisible()
    await expect(card.cardFooter).toHaveText('Footer actions')
  })
})
