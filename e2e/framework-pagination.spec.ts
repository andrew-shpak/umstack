import { expect, test } from '@playwright/test'

for (const framework of ['Vue', 'Svelte', 'Solid']) {
  test.describe(`${framework} Pagination`, () => {
    test.beforeEach(async ({ page }) => { await page.goto('/#pagination') })

    test('accepts and rejects controlled requests with custom content', async ({ page }) => {
      const demo = page.locator(`[data-pagination-demo="${framework}"]`)
      const nav = demo.getByRole('navigation', { name: `${framework} pages` })
      await expect(nav.getByRole('button', { name: 'Page 5', exact: true })).toHaveText('Ch. 5')
      await nav.getByRole('button', { name: 'Next page' }).click()
      await expect(nav.getByRole('button', { name: 'Page 6', exact: true })).toHaveAttribute('aria-current', 'page')
      await expect(demo.locator('output')).toHaveText('Requested 6; accepted 6; changes 1')
      await demo.getByLabel('Accept page changes').uncheck()
      await nav.getByRole('button', { name: 'Next page' }).click()
      await expect(demo.locator('output')).toHaveText('Requested 7; accepted 6; changes 2')
      await expect(nav.getByRole('button', { name: 'Page 6', exact: true })).toHaveAttribute('aria-current', 'page')
      await demo.getByLabel('Accept page changes').check()
      await nav.getByRole('button', { name: 'Jump forward' }).click()
      await expect(demo.locator('output')).toHaveText('Requested 9; accepted 9; changes 3')
      await expect(nav.getByRole('button', { name: 'Page 9', exact: true })).toHaveAttribute('aria-current', 'page')
    })

    test('uses actual RTL layout, reverses keyboard arrows and preserves focus', async ({ page }) => {
      const demo = page.locator(`[data-pagination-demo="${framework}"]`)
      const nav = demo.getByRole('navigation', { name: `${framework} pages` })
      await demo.getByRole('button', { name: 'Toggle direction' }).click()
      const previous = nav.getByRole('button', { name: 'Previous page' })
      const next = nav.getByRole('button', { name: 'Next page' })
      expect((await previous.boundingBox())!.x).toBeGreaterThan((await next.boundingBox())!.x)
      await expect(previous.locator('.pagination-chevron')).toHaveCSS('transform', 'matrix(-1, 0, 0, 1, 0, 0)')
      await nav.getByRole('button', { name: 'Page 5', exact: true }).focus()
      await page.keyboard.press('ArrowRight')
      await expect(nav.getByRole('button', { name: 'Page 4', exact: true })).toBeFocused()
      await page.keyboard.press('ArrowLeft')
      await expect(nav.getByRole('button', { name: 'Page 5', exact: true })).toBeFocused()
      await page.keyboard.press('End')
      await expect(nav.getByRole('button', { name: 'Page 20', exact: true })).toBeFocused()
      await page.keyboard.press('Home')
      await expect(nav.getByRole('button', { name: 'Page 1', exact: true })).toBeFocused()
      await page.keyboard.press('ArrowRight')
      await expect(nav.getByRole('button', { name: 'Page 20', exact: true })).toBeFocused()
    })

    test('clamps changing totals, supports compact looping and disables all input', async ({ page }) => {
      const demo = page.locator(`[data-pagination-demo="${framework}"]`)
      const nav = demo.getByRole('navigation', { name: `${framework} pages` })
      await demo.getByRole('button', { name: 'Change page count' }).click()
      await expect(nav.getByRole('button', { name: 'Page 3', exact: true })).toHaveAttribute('aria-current', 'page')
      await expect(demo.locator('output')).toHaveText('Requested 5; accepted 5; changes 0')
      await demo.getByRole('button', { name: 'Toggle compact' }).click()
      await expect(nav.locator('[aria-live]')).toHaveText('Chapter 3 of 3')
      await nav.getByRole('button', { name: 'Next page' }).click()
      await expect(nav.locator('[aria-live]')).toHaveText('Chapter 1 of 3')
      await expect(nav.getByRole('button', { name: 'Next page' })).toBeFocused()
      await nav.getByRole('button', { name: 'Previous page' }).click()
      await expect(nav.locator('[aria-live]')).toHaveText('Chapter 3 of 3')
      await demo.getByRole('button', { name: 'Toggle disabled' }).click()
      for (const button of await nav.getByRole('button').all()) await expect(button).toBeDisabled()
      await demo.getByRole('button', { name: 'Toggle compact' }).click()
      for (const button of await nav.getByRole('button').all()) await expect(button).toBeDisabled()
      await expect(demo.locator('output')).toHaveText('Requested 3; accepted 3; changes 2')
    })

    test('applies shared styles and disposes the framework root on navigation', async ({ page }) => {
      const demo = page.locator(`[data-pagination-demo="${framework}"]`)
      const nav = demo.getByRole('navigation', { name: `${framework} pages` })
      const selected = nav.getByRole('button', { name: 'Page 5', exact: true })
      expect((await selected.boundingBox())!.height).toBe(48)
      await expect(selected).toHaveCSS('border-radius', '9999px')
      const colors = await selected.evaluate(node => {
        const styles = getComputedStyle(node)
        const probe = document.createElement('span')
        probe.style.color = 'var(--um-success)'
        node.append(probe)
        const expected = getComputedStyle(probe).color
        probe.remove()
        return { actual: styles.backgroundColor, expected }
      })
      expect(colors.actual).toBe(colors.expected)
      await nav.getByRole('button', { name: 'Next page' }).click()
      await page.locator('#sidebar').getByRole('link', { name: 'Button', exact: true }).click()
      await expect(demo).toHaveCount(0)
      await page.locator('#sidebar').getByRole('link', { name: 'Pagination', exact: true }).click()
      await expect(demo.locator('output')).toHaveText('Requested 5; accepted 5; changes 0')
    })
  })
}
