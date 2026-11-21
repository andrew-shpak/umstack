import { expect, test } from '@playwright/test'
import { registry } from '../playground/src/registry'

const catalog = registry.filter(component => component.status === 'stable')
const profiles = [
  { name: 'light desktop', colorScheme: 'light', viewport: { width: 1280, height: 800 } },
  { name: 'dark desktop', colorScheme: 'dark', viewport: { width: 1280, height: 800 } },
  { name: 'light mobile', colorScheme: 'light', viewport: { width: 390, height: 844 } },
  { name: 'dark mobile', colorScheme: 'dark', viewport: { width: 390, height: 844 } },
] as const

test.use({ reducedMotion: 'reduce', screenshot: 'only-on-failure' })

for (const profile of profiles) {
  test.describe(`Catalog visuals on ${profile.name}`, () => {
    test.use({ colorScheme: profile.colorScheme, viewport: profile.viewport })

    for (const { slug, name } of catalog) {
      test(`${name} renders within the preview width`, async ({ page }, info) => {
        await page.goto(`/#${slug}`)
        const preview = page.locator('.preview__mount')
        await expect(preview).toBeVisible()
        await expect(page.locator('html')).toHaveAttribute('data-theme', profile.colorScheme)
        await expect.poll(() => preview.evaluate(node => ({
          content: node.childElementCount > 0 && node.getBoundingClientRect().height > 0,
          overflow: Math.max(0, node.scrollWidth - node.clientWidth - 1),
        }))).toEqual({ content: true, overflow: 0 })

        if (process.env.UMSTACK_VISUAL_CAPTURES === '1') {
          await info.attach(`${slug}-${profile.colorScheme}`, {
            body: await preview.screenshot({ animations: 'disabled', caret: 'hide' }),
            contentType: 'image/png',
          })
        }
      })
    }
  })
}
