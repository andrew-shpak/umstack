import { expect, test } from '@playwright/test'

test.use({ reducedMotion: 'reduce', screenshot: 'only-on-failure' })

for (const colorScheme of ['light', 'dark'] as const) {
  test.describe(`Angular published components in ${colorScheme}`, () => {
    test.use({ colorScheme })

    test('paints the bound checkbox size and color and updates the model once per change', async ({ page }) => {
      await page.goto('/tests/fixtures/angular-metadata.html')
      const checkbox = page.getByRole('checkbox', { name: 'Include archived courses' })
      const status = page.getByRole('status', { name: 'Checkbox changes' })
      const checkmark = page.locator('.checkbox-icon')
      await expect(checkbox).toHaveCSS('width', '24px')
      await expect(checkbox).toHaveCSS('height', '24px')
      await expect(checkmark).toHaveCSS('opacity', '0')
      await expect(status).toHaveText('0 changes, unchecked')

      await checkbox.check()
      await expect(status).toHaveText('1 changes, checked')
      await expect(checkmark).toHaveCSS('opacity', '1')
      const secondary = colorScheme === 'light' ? [120, 40, 200] : [147, 83, 211]
      await expect(checkbox).toHaveCSS('background-color', `rgb(${secondary.join(', ')})`)
      const image = await page.locator('.checkbox-icon-wrapper').screenshot({ animations: 'disabled', scale: 'css' })
      const fillCoverage = await page.evaluate(async ({ data, secondary: [red, green, blue] }) => {
        const image = new Image()
        image.src = `data:image/png;base64,${data}`
        await image.decode()
        const canvas = document.createElement('canvas')
        canvas.width = image.width
        canvas.height = image.height
        const context = canvas.getContext('2d')!
        context.drawImage(image, 0, 0)
        const pixels = context.getImageData(0, 0, canvas.width, canvas.height).data
        let matching = 0
        for (let offset = 0; offset < pixels.length; offset += 4) {
          if (pixels[offset] === red && pixels[offset + 1] === green && pixels[offset + 2] === blue) matching++
        }
        return matching / (pixels.length / 4)
      }, { data: image.toString('base64'), secondary })
      expect(fillCoverage).toBeGreaterThan(0.5)

      await checkbox.uncheck()
      await expect(status).toHaveText('2 changes, unchecked')
      await expect(checkmark).toHaveCSS('opacity', '0')

      const notes = page.getByRole('textbox', { name: 'Notes' })
      await expect(notes).toHaveAttribute('minlength', '2')
      await expect(notes).toHaveAttribute('maxlength', '12')
    })

    test('places the Tooltip arrow toward its trigger and repositions when its inputs change', async ({ page }) => {
      await page.goto('/tests/fixtures/angular-metadata.html')
      const trigger = page.getByRole('button', { name: 'Export roster' })
      const tooltip = page.getByRole('tooltip')
      const arrow = tooltip.locator('.tooltip-arrow')

      await trigger.focus()
      await expect(tooltip).toHaveText('Downloads a CSV file')
      await expect(trigger).toHaveAccessibleDescription('Downloads a CSV file')
      await expect(arrow).toBeVisible()
      await expect(arrow).toHaveCSS('rotate', '45deg')
      const anchor = page.locator('.tooltip-trigger')
      const anchorBox = (await anchor.boundingBox())!
      const bottomBox = (await tooltip.boundingBox())!
      const arrowBox = (await arrow.boundingBox())!
      await expect(tooltip).toHaveCSS('margin-block-start', '7px')
      expect(bottomBox.y).toBeGreaterThan(anchorBox.y + anchorBox.height)
      expect(arrowBox.y).toBeLessThan(bottomBox.y)
      expect(arrowBox.x + arrowBox.width / 2).toBeCloseTo(bottomBox.x + bottomBox.width / 2, 0)

      await page.keyboard.press('Escape')
      await expect(tooltip).toBeHidden()
      await page.getByRole('button', { name: 'Move tooltip above' }).click()
      await trigger.focus()
      await expect(tooltip).toBeVisible()
      await expect(arrow).toHaveCount(0)
      await expect(tooltip).toHaveCSS('margin-block-end', '3px')
      const currentAnchorBox = (await anchor.boundingBox())!
      const topBox = (await tooltip.boundingBox())!
      expect(topBox.y + topBox.height).toBeLessThan(currentAnchorBox.y)
    })
  })
}
