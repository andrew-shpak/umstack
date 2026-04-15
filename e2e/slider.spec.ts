import { test, expect } from '@playwright/test'
import { SliderPage } from './pages/slider'

test.describe('Slider', () => {
  let slider: SliderPage

  test.beforeEach(async ({ page }) => {
    slider = new SliderPage(page)
    await slider.goto()
  })

  test('renders range slider', async () => {
    await expect(slider.sliderInput).toBeVisible()
    await expect(slider.sliderInput).toHaveAttribute('type', 'range')
  })

  test('slider has correct min/max attributes', async () => {
    await expect(slider.sliderInput).toHaveAttribute('min', '0')
    await expect(slider.sliderInput).toHaveAttribute('max', '100')
  })
})
