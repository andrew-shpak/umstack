import { test, expect } from '@playwright/test'
import { ComponentPreview } from './pages/component-preview'

test('Spacer applies numeric pixel gaps in block and inline layouts', async ({ page }) => {
  const preview = new ComponentPreview(page, 'spacer')
  await preview.goto()
  const above = await preview.preview.getByText('Above', { exact: true }).boundingBox()
  const below = await preview.preview.getByText('Below (24px)', { exact: true }).boundingBox()
  expect(below!.y - above!.y - above!.height).toBeCloseTo(24, 0)
  const left = await preview.preview.getByText('Left', { exact: true }).boundingBox()
  const right = await preview.preview.getByText('Right (40px gap)', { exact: true }).boundingBox()
  expect(right!.x - left!.x - left!.width).toBeCloseTo(40, 0)
})

test('ScrollShadow respects host dimensions and follows keyboard scrolling and content changes', async ({ page }) => {
  const preview = new ComponentPreview(page, 'scroll-area')
  await preview.goto()
  const scroll = preview.preview.getByRole('region', { name: 'Scrollable rows', exact: true })
  await expect(scroll).toHaveAttribute('data-scroll', 'end')
  const dimensions = await scroll.evaluate(node => ({ height: node.clientHeight, content: node.scrollHeight }))
  expect(dimensions.height).toBeLessThanOrEqual(180)
  expect(dimensions.content).toBeGreaterThan(dimensions.height)
  await scroll.focus()
  await page.keyboard.press('ArrowDown')
  await expect(scroll).toHaveAttribute('data-scroll', 'both')
  await page.keyboard.press('End')
  await expect(scroll).toHaveAttribute('data-scroll', 'start')
  await scroll.locator('.scroll-shadow-content').evaluate(node => node.replaceChildren(document.createTextNode('Fits')))
  await expect(scroll).not.toHaveAttribute('data-scroll')
  await expect(preview.preview.getByRole('region', { name: 'Custom shadow rows' })).toHaveCSS('--scroll-shadow-size', '60px')
})

test('ScrollShadow masks the correct horizontal edges in LTR and RTL', async ({ page }) => {
  const preview = new ComponentPreview(page, 'scroll-area')
  await preview.goto()
  const scroll = preview.preview.getByRole('region', { name: 'Scrollable columns' })
  for (const direction of ['ltr', 'rtl'] as const) {
    await scroll.evaluate((node, dir) => { node.dir = dir; node.scrollLeft = 0; node.dispatchEvent(new Event('scroll')) }, direction)
    await expect(scroll).toHaveAttribute('data-scroll', 'end')
    await expect(scroll).toHaveCSS('mask-image', new RegExp(direction === 'ltr' ? 'to left' : 'to right'))
    await scroll.evaluate((node, dir) => { node.scrollLeft = dir === 'ltr' ? 150 : -150 }, direction)
    await expect(scroll).toHaveAttribute('data-scroll', 'both')
    await scroll.evaluate((node, dir) => { node.scrollLeft = dir === 'ltr' ? node.scrollWidth : -node.scrollWidth }, direction)
    await expect(scroll).toHaveAttribute('data-scroll', 'start')
    await expect(scroll).toHaveCSS('mask-image', new RegExp(direction === 'ltr' ? 'to right' : 'to left'))
  }
})
