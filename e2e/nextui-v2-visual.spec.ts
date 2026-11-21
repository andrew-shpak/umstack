import { expect, test, type Locator, type Page } from '@playwright/test'

const modalWidths = { xs: 320, sm: 384, md: 448, lg: 512, xl: 576, '2xl': 672, '3xl': 768, '4xl': 896, '5xl': 1024 }
// @heroui/theme 2.4.26 light content1 and dark zinc[900].
const referenceSurface = { light: [255, 255, 255, 255], dark: [24, 24, 27, 255] }

async function openOverlay(page: Page, kind: 'modal' | 'drawer' | 'alert-dialog', attributes = '') {
  await page.goto(`/#${kind}`)
  await page.evaluate(async ({ kind, attributes }) => {
    await customElements.whenDefined(`um-${kind}`)
    // Use a plain fixture to measure the component without the showcase layout.
    document.body.innerHTML = `<um-${kind} open disable-animation aria-label="Preview" ${attributes}>
      <um-${kind}-body><p>Preview content</p></um-${kind}-body>
    </um-${kind}>`
  }, { kind, attributes })
  const dialog = page.locator(`um-${kind} > dialog:modal`)
  await expect(dialog).toBeVisible()
  return dialog
}

async function expectSurfacePaint(dialog: Locator, theme: keyof typeof referenceSurface) {
  const image = await dialog.screenshot({ animations: 'disabled', caret: 'hide' })
  const actual = await dialog.evaluate(async (_, image) => {
    const png = new Image()
    png.src = `data:image/png;base64,${image}`
    await png.decode()
    const context = document.createElement('canvas').getContext('2d')!
    context.canvas.width = png.width
    context.canvas.height = png.height
    context.drawImage(png, 0, 0)
    // Choose a blank point along the left edge, clear of the border and text.
    return [...context.getImageData(8, Math.floor(png.height / 2), 1, 1).data]
  }, image.toString('base64'))
  const delta = actual.map((channel, index) => Math.abs(channel - referenceSurface[theme][index]))
  expect(Math.max(...delta)).toBeLessThanOrEqual(1)
}

test.use({ reducedMotion: 'reduce', screenshot: 'only-on-failure' })

for (const theme of ['light', 'dark'] as const) {
  test.describe(`NextUI v2 overlay visuals in ${theme}`, () => {
    test.use({ colorScheme: theme })

    test('matches the desktop Modal width scale and paints the theme surface', async ({ page }) => {
      const dialog = await openOverlay(page, 'modal')
      const host = page.locator('um-modal')
      for (const [size, width] of Object.entries(modalWidths)) {
        await host.evaluate((node, size) => node.setAttribute('size', size), size)
        await expect(dialog).toHaveCSS('width', `${width}px`)
      }
      await expectSurfacePaint(dialog, theme)
    })

    test('keeps the auto Modal bottom sheet on phones and centers it on desktop', async ({ page }) => {
      await page.setViewportSize({ width: 390, height: 844 })
      const dialog = await openOverlay(page, 'modal')
      const phone = (await dialog.boundingBox())!
      expect(phone.x).toBe(0)
      expect(phone.width).toBe(390)
      expect(phone.y + phone.height).toBeCloseTo(844)

      await page.setViewportSize({ width: 1280, height: 800 })
      const desktop = (await dialog.boundingBox())!
      expect(desktop.x + desktop.width / 2).toBeCloseTo(640, 0)
      expect(desktop.y + desktop.height / 2).toBeCloseTo(400, 0)
    })

    test('uses the full viewport and square corners for full-screen Modal', async ({ page }) => {
      await page.setViewportSize({ width: 390, height: 844 })
      const dialog = await openOverlay(page, 'modal', 'size="full"')
      expect(await dialog.boundingBox()).toEqual({ x: 0, y: 0, width: 390, height: 844 })
      await expect(dialog).toHaveCSS('border-radius', '0px')
    })

    for (const placement of ['top-center', 'bottom-center'] as const) {
      test(`centers a ${placement} Modal on desktop and preserves its phone edge`, async ({ page }) => {
        await page.setViewportSize({ width: 390, height: 844 })
        const dialog = await openOverlay(page, 'modal', `placement="${placement}"`)
        const mobile = (await dialog.boundingBox())!
        expect(placement === 'top-center' ? mobile.y : 844 - mobile.y - mobile.height).toBe(4)
        await page.setViewportSize({ width: 1280, height: 800 })
        const desktop = (await dialog.boundingBox())!
        expect(desktop.y + desktop.height / 2).toBeCloseTo(400, 0)
      })
    }

    for (const placement of ['top', 'right', 'bottom', 'left'] as const) {
      test(`keeps the Drawer attached to the ${placement} viewport edge`, async ({ page }) => {
        const viewport = { width: 1280, height: 800 }
        await page.setViewportSize(viewport)
        const dialog = await openOverlay(page, 'drawer', `placement="${placement}"`)
        const rect = (await dialog.boundingBox())!
        const horizontal = placement === 'top' || placement === 'bottom'
        expect(horizontal ? rect.width : rect.height).toBe(horizontal ? viewport.width : viewport.height)
        const edges = { top: rect.y, right: viewport.width - rect.x - rect.width, bottom: viewport.height - rect.y - rect.height, left: rect.x }
        expect(edges[placement]).toBe(0)
        await expectSurfacePaint(dialog, theme)
      })
    }

    test('centers the AlertDialog and paints its themed surface', async ({ page }) => {
      await page.setViewportSize({ width: 1280, height: 800 })
      const dialog = await openOverlay(page, 'alert-dialog')
      const box = (await dialog.boundingBox())!
      expect(box.x + box.width / 2).toBeCloseTo(640, 0)
      expect(box.y + box.height / 2).toBeCloseTo(400, 0)
      await expect(dialog).toHaveCSS('border-radius', '14px')
      await expectSurfacePaint(dialog, theme)
    })
  })
}
