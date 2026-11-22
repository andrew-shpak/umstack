import { AxeBuilder } from '@axe-core/playwright'
import { expect, test, type Page, type TestInfo } from '@playwright/test'

async function expectNoViolations(page: Page, testInfo: TestInfo) {
  const { violations } = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze()

  if (violations.length) {
    await testInfo.attach('axe violations', {
      body: JSON.stringify(violations, null, 2),
      contentType: 'application/json',
    })
  }
  expect(violations.map(rule => ({
    rule: rule.id,
    targets: rule.nodes.map(node => node.target),
  }))).toEqual([])
}

test.use({ reducedMotion: 'reduce' })

test('the playground catalog and getting-started guide have no axe violations', async ({ page }, testInfo) => {
  await page.goto('/')
  await expect(page.locator('#component-catalog')).toBeVisible()
  await expectNoViolations(page, testInfo)

  await page.locator('a[href="#getting-started"]').click()
  await expect(page.getByRole('heading', { name: 'Getting started', level: 1 })).toBeVisible()
  await expectNoViolations(page, testInfo)
})

test('the open mobile catalog in the dark theme has no axe violations', async ({ page }, testInfo) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.emulateMedia({ colorScheme: 'dark', reducedMotion: 'reduce' })
  await page.goto('/#select')
  await page.getByRole('button', { name: 'Components', exact: true }).click()
  await expect(page.getByRole('searchbox', { name: 'Search components' })).toBeFocused()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  await expectNoViolations(page, testInfo)
})

test('a visible native modal has no axe violations', async ({ page }, testInfo) => {
  await page.goto('/#modal')
  await page.getByRole('button', { name: 'Default (md)', exact: true }).click()
  await expect(page.getByRole('dialog')).toBeVisible()
  await expectNoViolations(page, testInfo)
})
