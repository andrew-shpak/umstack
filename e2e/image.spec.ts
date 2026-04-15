import { test, expect } from '@playwright/test'
import { ImagePage } from './pages/image'

test.describe('Image', () => {
  let image: ImagePage

  test.beforeEach(async ({ page }) => {
    image = new ImagePage(page)
    await image.goto()
  })

  test('renders image container', async () => {
    const count = await image.imageFrame.count()
    expect(count).toBeGreaterThan(0)
  })
})
