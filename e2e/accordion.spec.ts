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
  })

  test('content is hidden when collapsed', async () => {
    await expect(accordion.firstItem).not.toHaveAttribute('open', '')
  })

  test('shows slotted content once expanded', async () => {
    await expect(accordion.firstContent).toBeHidden()
    await accordion.toggleItem(0)
    await expect(accordion.firstContent).toBeVisible()
    await expect(accordion.firstContent).toHaveText('A multi-framework component library with shared CSS.')
  })

  test('moves focus between triggers with arrows, Home and End and toggles with Enter', async ({ page }) => {
    const triggers = accordion.items.locator('.accordion-trigger')
    await triggers.nth(0).focus()
    await page.keyboard.press('ArrowDown')
    await expect(triggers.nth(1)).toBeFocused()
    await page.keyboard.press('End')
    await expect(triggers.nth(2)).toBeFocused()
    await page.keyboard.press('ArrowDown')
    await expect(triggers.nth(0)).toBeFocused()
    await page.keyboard.press('ArrowUp')
    await expect(triggers.nth(2)).toBeFocused()
    await page.keyboard.press('Home')
    await expect(triggers.nth(0)).toBeFocused()
    await expect(accordion.firstItem).not.toHaveAttribute('open', '')
    await page.keyboard.press('Enter')
    await expect(accordion.firstItem).toHaveAttribute('open', '')
  })

  test('disabled items cannot be opened by pointer or keyboard', async ({ page }) => {
    const section = accordion.section('Disabled item')
    const disabled = section.locator('.accordion-item[data-disabled="true"]')
    const trigger = disabled.locator('.accordion-trigger')
    await expect(trigger).toHaveAttribute('aria-disabled', 'true')
    await expect(trigger).toHaveAttribute('tabindex', '-1')
    await trigger.click({ force: true })
    await expect(disabled).not.toHaveAttribute('open', '')
    const enabled = section.locator('.accordion-trigger').first()
    await enabled.focus()
    await page.keyboard.press('ArrowDown')
    await expect(enabled).toBeFocused()
    await page.keyboard.press('Tab')
    await expect(trigger).not.toBeFocused()
  })
})
