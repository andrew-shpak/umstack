import { expect, test } from '@playwright/test'

test.beforeEach(async ({ page }) => {
  await page.goto('/#umsystem-workflow')
})

test('composed course form submits native values and resets the edited controls', async ({ page }) => {
  await expect(page.getByRole('heading', { name: 'Course setup', exact: true })).toBeVisible({ timeout: 2000 })
  await page.getByLabel('Course name', { exact: true }).fill('Database systems')
  await page.getByLabel('Credits', { exact: true }).fill('4.5')
  await page.getByRole('switch', { name: 'Publish course' }).focus()
  await page.keyboard.press('Space')
  await page.getByRole('button', { name: 'Save course', exact: true }).click()
  await expect(page.getByTestId('course-result')).toHaveText('Saved Database systems · 4.5 credits · published')
  await page.getByRole('button', { name: 'Reset form', exact: true }).click()
  await expect(page.getByLabel('Course name', { exact: true })).toHaveValue('Introduction to Programming')
  await expect(page.getByLabel('Credits', { exact: true })).toHaveValue('3')
  await expect(page.getByRole('switch', { name: 'Publish course' })).not.toBeChecked()
})

test('appearance changes preserve a draft, and tabs keep their panels', async ({ page }) => {
  await expect(page.getByRole('heading', { name: 'Course setup', exact: true })).toBeVisible({ timeout: 2000 })
  const course = page.getByLabel('Course name', { exact: true })
  await course.fill('A draft course')
  await page.getByRole('button', { name: 'Highlight fields', exact: true }).click()
  await expect(course).toHaveValue('A draft course')
  await page.getByRole('tab', { name: 'Preview', exact: true }).click()
  await expect(page.getByRole('tabpanel', { name: 'Preview', exact: true })).toBeVisible()
  await expect(page.getByTestId('course-preview')).toContainText('A draft course')
  await page.getByRole('tab', { name: 'Details', exact: true }).click()
  await expect(course).toHaveValue('A draft course')
})

test('light and dark themed course examples fit narrow screens', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await expect(page.getByRole('heading', { name: 'Course setup', exact: true })).toBeVisible({ timeout: 2000 })
  for (const theme of ['light', 'dark']) {
    await page.getByTestId('course-workshop').evaluate((host, value) => host.setAttribute('data-theme', value), theme)
    const host = page.getByTestId('course-workshop')
    const bounds = await host.boundingBox()
    expect(bounds).not.toBeNull()
    const widths = await host.evaluate(element => ({ scroll: element.scrollWidth, client: element.clientWidth }))
    expect(widths.scroll).toBeLessThanOrEqual(widths.client + 1)
    await expect(page.getByRole('button', { name: 'Save course', exact: true })).toBeVisible()
  }
})
