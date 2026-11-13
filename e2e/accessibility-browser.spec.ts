import { expect, test, type Page } from '@playwright/test'

// Use the playground's package imports and CSS, with a small consumer-owned fixture.
async function mount(page: Page, markup: string) {
  await page.goto('/#button')
  await page.waitForFunction(() => customElements.get('um-tooltip') !== undefined)
  const preview = page.locator('.preview__mount')
  await preview.evaluate((node, html) => { node.innerHTML = html }, markup)
  return preview
}

test('tooltip describes the focused button, opens in the top layer, and restores author help when disabled', async ({ page }) => {
  const preview = await mount(page, `
    <p id="save-help">Changes stay in this course.</p>
    <button type="button">Before tooltip</button>
    <um-tooltip content="Save your changes">
      <button type="button" aria-describedby="save-help">Save course</button>
    </um-tooltip>`)
  const button = preview.getByRole('button', { name: 'Save course', exact: true })
  const host = preview.locator('um-tooltip')
  const bubble = host.getByRole('tooltip')

  await preview.getByRole('button', { name: 'Before tooltip' }).focus()
  await page.keyboard.press('Tab')
  await expect(button).toBeFocused()
  await expect(button).toHaveAccessibleDescription('Changes stay in this course. Save your changes')
  await expect(bubble).toBeVisible()
  await expect.poll(() => bubble.evaluate(node => node.matches(':popover-open'))).toBe(true)

  await host.evaluate(node => node.setAttribute('content', 'Save the updated course'))
  await expect(button).toHaveAccessibleDescription('Changes stay in this course. Save the updated course')
  await expect(button).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(bubble).toBeHidden()
  await expect(button).toBeFocused()

  await host.evaluate(node => node.setAttribute('is-disabled', ''))
  await expect(button).toHaveAccessibleDescription('Changes stay in this course.')
  await expect(button).toHaveAttribute('aria-describedby', 'save-help')
  await host.evaluate(node => node.removeAttribute('is-disabled'))
  await expect(button).toHaveAccessibleDescription('Changes stay in this course. Save the updated course')
})

test('tooltip follows replaced trigger content and cleans up descriptions on disconnect', async ({ page }) => {
  const preview = await mount(page, `
    <p id="trigger-help">Author help.</p>
    <button type="button">Before tooltip</button>
    <um-tooltip content="More details"><button type="button">Original action</button></um-tooltip>`)
  await preview.locator('.tooltip-trigger').evaluate(node => {
    const button = document.createElement('button')
    button.textContent = 'Replacement action'
    button.setAttribute('aria-describedby', 'trigger-help')
    node.replaceChildren(button)
  })
  const button = preview.getByRole('button', { name: 'Replacement action' })
  await expect(button).toHaveAccessibleDescription('Author help. More details')
  await preview.getByRole('button', { name: 'Before tooltip' }).focus()
  await page.keyboard.press('Tab')
  await expect(button).toBeFocused()
  await expect(preview.getByRole('tooltip')).toBeVisible()
  await preview.locator('um-tooltip').evaluate(node => {
    const button = node.querySelector('button')!
    node.remove()
    document.querySelector('.preview__mount')!.append(button)
  })
  await expect(button).toHaveAttribute('aria-describedby', 'trigger-help')
  await expect(button).toHaveAccessibleDescription('Author help.')
  await expect(page.locator('[popover]:popover-open')).toHaveCount(0)
})

test('native input keeps its accessible name, author help, draft and focus as errors change', async ({ page }) => {
  const preview = await mount(page, `
    <p id="course-help">Visible to your students.</p>
    <um-input label="Course title" name="title" description="Use a short title."
      aria-describedby="course-help" clearable="false"></um-input>`)
  const host = preview.locator('um-input')
  const input = preview.getByRole('textbox', { name: 'Course title', exact: true })
  await preview.locator('label', { hasText: 'Course title' }).click()
  await expect(input).toBeFocused()
  await expect(input).toHaveAccessibleDescription('Use a short title. Visible to your students.')
  await input.fill('Browser testing')
  await input.evaluate((node: HTMLInputElement) => node.setSelectionRange(0, 7))
  await host.evaluate(node => node.setAttribute('error-message', 'Choose a unique title.'))
  await expect(input).toHaveAccessibleDescription('Choose a unique title. Visible to your students.')
  await expect(input).toHaveAttribute('aria-invalid', 'true')
  await expect(input).toHaveValue('Browser testing')
  await expect(input).toBeFocused()
  expect(await input.evaluate((node: HTMLInputElement) => [node.selectionStart, node.selectionEnd])).toEqual([0, 7])
  await host.evaluate(node => node.removeAttribute('error-message'))
  await expect(input).toHaveAccessibleDescription('Use a short title. Visible to your students.')
  await host.evaluate(node => node.removeAttribute('aria-describedby'))
  await expect(input).toHaveAccessibleDescription('Use a short title.')
})

test('keyboard focus has a visible outline on the actual button', async ({ page }) => {
  const preview = await mount(page, `
    <button type="button">Before action</button>
    <um-button>Save course</um-button>`)
  const button = preview.getByRole('button', { name: 'Save course' })
  await preview.getByRole('button', { name: 'Before action' }).focus()
  await page.keyboard.press('Tab')
  await expect(button).toBeFocused()
  await expect.poll(() => button.evaluate(node => node.matches(':focus-visible'))).toBe(true)
  await expect(button).toHaveCSS('outline-style', 'solid')
  await expect(button).toHaveCSS('outline-width', '2px')
  await expect(button).toHaveCSS('outline-offset', '2px')
})

test('forced colors exposes operable native switches and visible native progress', async ({ page }) => {
  await page.emulateMedia({ forcedColors: 'active' })
  const preview = await mount(page, `
    <button type="button">Before notifications</button>
    <um-switch>Course notifications</um-switch>
    <um-progress label="Course import" value="40"></um-progress>`)
  const control = preview.getByRole('switch', { name: 'Course notifications' })
  await expect(control).toHaveCSS('appearance', 'auto')
  await expect(control).toHaveCSS('clip-path', 'none')
  await expect(preview.locator('.switch-wrapper')).toBeHidden()
  const bounds = await control.boundingBox()
  expect(bounds!.width).toBeGreaterThan(10)
  expect(bounds!.height).toBeGreaterThan(10)
  await preview.getByRole('button', { name: 'Before notifications' }).focus()
  await page.keyboard.press('Tab')
  await expect(control).toBeFocused()
  await page.keyboard.press('Space')
  await expect(control).toBeChecked()
  await control.click()
  await expect(control).not.toBeChecked()

  const progress = preview.getByRole('progressbar', { name: 'Course import' })
  await expect(progress).toHaveCSS('appearance', 'auto')
  await expect(progress).toHaveCSS('clip-path', 'none')
  expect((await progress.boundingBox())!.height).toBeGreaterThan(10)
  await expect(progress).toHaveJSProperty('value', 40)
  await expect(preview.locator('.progress-track')).toBeHidden()
  await preview.locator('um-progress').evaluate(node => node.setAttribute('value', '80'))
  await expect(progress).toHaveJSProperty('value', 80)
})

test('reduced motion suppresses switch animation while preserving keyboard interaction', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  const preview = await mount(page, '<um-switch>Course notifications</um-switch>')
  const control = preview.getByRole('switch', { name: 'Course notifications' })
  await control.focus()
  await page.keyboard.press('Space')
  await expect(control).toBeChecked()
  for (const selector of ['.switch-wrapper', '.switch-thumb']) {
    const durations = await preview.locator(selector).evaluate(node =>
      getComputedStyle(node).transitionDuration.split(',').map(value => Number.parseFloat(value)))
    // The component uses none; the global preflight may supply a 0.01ms safety cap.
    expect(durations.every(duration => duration <= 0.00001)).toBe(true)
  }
  await page.keyboard.press('Space')
  await expect(control).not.toBeChecked()
})
