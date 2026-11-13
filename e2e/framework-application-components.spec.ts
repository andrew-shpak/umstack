import { expect, test, type Locator, type Page } from '@playwright/test'

const frameworks = ['React', 'Vue', 'Svelte', 'Solid', 'Angular'] as const

type Framework = typeof frameworks[number]

function frameworkDemo(page: Page) {
  return page.locator('.preview__mount .showcase__section').filter({
    has: page.getByRole('heading', { name: 'Framework adapter', exact: true }),
  })
}

async function openDemo(page: Page, slug: string, framework: Framework) {
  await page.goto(`/#${slug}`)
  const demo = frameworkDemo(page)
  await demo.getByRole('combobox', { name: 'Framework adapter', exact: true }).selectOption(framework)
  return demo
}

function searchField(demo: Locator) {
  return demo.getByRole('searchbox', { name: 'Search courses', exact: true })
}

for (const framework of frameworks) {
  test.describe(`${framework} application components`, () => {
    test('searches with Enter and clears through the native button while retaining input focus', async ({ page }) => {
      const demo = await openDemo(page, 'search-input', framework)
      const input = searchField(demo)
      const output = demo.locator('output')
      const clear = demo.locator('button.search-input-clear')
      await expect(input).toBeVisible()
      await expect(clear).toBeDisabled()

      await input.fill('Mathematics')
      await input.press('Enter')
      await expect(output).toHaveText('Searching for: Mathematics')
      await expect(page).toHaveURL(/#search-input$/)
      await expect(input).toBeFocused()
      await expect(clear).toBeEnabled()

      await clear.click()
      await expect(input).toHaveValue('')
      await expect(input).toBeFocused()
      await expect(clear).toBeDisabled()
      await expect(output).toHaveText('Searching for:')

      await input.fill('Physics')
      await expect(output).toHaveText('Searching for: Physics')
      await expect(input).toHaveValue('Physics')
    })

    test('serializes the current query and restores the native reset default', async ({ page }) => {
      const demo = await openDemo(page, 'search-input', framework)
      const input = searchField(demo)
      const query = () => input.evaluate((node: HTMLInputElement) => new FormData(node.form!).get('query'))
      await expect(input).toBeVisible()
      await input.fill('Geometry')
      await input.press('Enter')
      await expect(demo.locator('output')).toHaveText('Searching for: Geometry')
      expect(await query()).toBe('Geometry')

      await demo.getByRole('button', { name: 'Reset search', exact: true }).click()
      await expect(input).toHaveValue('')
      await expect(demo.locator('button.search-input-clear')).toBeDisabled()
      expect(await query()).toBe('')
      // A reset restores input state without submitting or searching for the empty default.
      await expect(demo.locator('output')).toHaveText('Searching for: Geometry')

      await input.fill('Algebra')
      await input.press('Enter')
      await expect(demo.locator('output')).toHaveText('Searching for: Algebra')
      expect(await query()).toBe('Algebra')
    })

    test('moves step focus and current/completed state with pointer, arrows, Home and End', async ({ page }) => {
      const demo = await openDemo(page, 'stepper', framework)
      const steps = demo.getByRole('navigation', { name: 'Course setup', exact: true })
      const details = steps.getByRole('button', { name: 'Step 1: Details', exact: true })
      const students = steps.getByRole('button', { name: 'Step 2: Students', exact: true })
      const review = steps.getByRole('button', { name: 'Step 3: Review', exact: true })
      await expect(details).toHaveAttribute('aria-current', 'step')
      await expect(details).toHaveAttribute('tabindex', '0')
      await expect(students).toHaveAttribute('tabindex', '-1')

      await students.click()
      await expect(students).toBeFocused()
      await expect(students).toHaveAttribute('aria-current', 'step')
      await expect(demo.locator('output')).toHaveText('Current step: students')
      await expect(steps.locator('.stepper-item').nth(0)).toHaveAttribute('data-completed', 'true')

      await students.press('ArrowRight')
      await expect(review).toBeFocused()
      await expect(review).toHaveAttribute('aria-current', 'step')
      await expect(demo.locator('output')).toHaveText('Current step: review')
      await review.press('Home')
      await expect(details).toBeFocused()
      await expect(details).toHaveAttribute('aria-current', 'step')
      await expect(steps.locator('.stepper-item[data-completed="true"]')).toHaveCount(0)
      await details.press('End')
      await expect(review).toBeFocused()
      await review.press('ArrowRight')
      await expect(details).toBeFocused()
      await expect(demo.locator('output')).toHaveText('Current step: details')
      await expect(steps.locator('[aria-current="step"]')).toHaveCount(1)
    })
  })
}

test('switching lazy adapters and returning to the route mounts fresh search state', async ({ page }) => {
  let demo = await openDemo(page, 'search-input', 'React')
  for (const framework of frameworks) {
    await demo.getByRole('combobox', { name: 'Framework adapter', exact: true }).selectOption(framework)
    const input = searchField(demo)
    await expect(input).toHaveCount(1)
    await expect(input).toHaveValue('')
    await expect(demo.locator('output')).toBeEmpty()
    await input.fill(framework)
    await input.press('Enter')
    await expect(demo.locator('output')).toHaveText(`Searching for: ${framework}`)
  }

  await page.locator('#sidebar').getByRole('link', { name: 'Button', exact: true }).click()
  await expect(frameworkDemo(page)).toHaveCount(0)
  await page.locator('#sidebar').getByRole('link', { name: 'SearchInput', exact: true }).click()
  demo = frameworkDemo(page)
  await expect(demo.getByRole('combobox', { name: 'Framework adapter', exact: true })).toHaveValue('React')
  await expect(searchField(demo)).toHaveValue('')
  await expect(demo.locator('output')).toBeEmpty()
  await searchField(demo).fill('After navigation')
  await searchField(demo).press('Enter')
  await expect(demo.locator('output')).toHaveText('Searching for: After navigation')
})
