import { expect, test } from '@playwright/test'
import type { Page } from '@playwright/test'
import { ComponentPreview } from './pages/component-preview.js'

const pageErrors = new WeakMap<Page, string[]>()
test.beforeEach(({ page }) => {
  const errors: string[] = []
  pageErrors.set(page, errors)
  page.on('pageerror', error => errors.push(error.message))
})
test.afterEach(({ page }) => {
  expect(pageErrors.get(page), 'component previews have no uncaught runtime errors').toEqual([])
})

test('EmptyState renders the UMSystem surface and keeps its actions interactive', async ({ page }) => {
  const preview = new ComponentPreview(page, 'empty-state')
  await preview.goto()
  const collection = preview.section('Collection with an action')
  const state = collection.getByRole('region', { name: 'No courses yet' })
  await expect(state).toHaveAccessibleDescription('Create a course to start planning your semester.')
  await expect(state).toHaveCSS('display', 'flex')
  await expect(state).toHaveCSS('border-top-style', 'dashed')
  await expect(state).toHaveCSS('padding-top', '64px')
  await expect(state).toHaveCSS('animation-name', 'um-empty-state-enter')
  await expect(state.locator('.empty-state-icon')).toHaveCSS('width', '80px')
  await expect(state.locator('.empty-state-icon svg')).toHaveCSS('width', '40px')
  await expect(state.locator('.empty-state-icon svg')).toHaveCSS('height', '40px')
  await expect(collection.getByRole('button', { name: 'Create course' })).toHaveCSS('border-top-width', '0px')
  await collection.getByRole('button', { name: 'Create course' }).click()
  await expect(collection.getByRole('region', { name: 'Course created' })).toHaveAccessibleDescription('Introduction to Programming is ready for students.')
  await expect(collection.locator('[data-result]')).toHaveText('Created: Introduction to Programming')
  await preview.section('Compact').getByRole('button', { name: 'Clear filters' }).click()
  await expect(preview.preview.locator('[data-filter-result]')).toHaveText('Filters cleared. You can search again.')
  await expect(preview.section('Rich title and description').getByRole('heading', { name: 'No students in this group', level: 2 })).toBeVisible()
  await expect(preview.section('Motion disabled').locator('.empty-state')).toHaveCSS('animation-name', 'none')
})

test('Stat updates its metric and uses distinct semantic tones in both themes', async ({ page }) => {
  const preview = new ComponentPreview(page, 'stat')
  await preview.goto()
  const live = preview.section('Live metric with rich content')
  const metric = live.getByRole('group', { name: 'Registered students' })
  await expect(metric.locator('.stat-value')).toHaveText('128')
  await expect(metric).toHaveAccessibleDescription(/Current semester.*Increasing:.*8 this week/)
  await expect(metric).toHaveCSS('animation-name', 'um-stat-enter')
  await live.getByRole('button', { name: 'Register student' }).click()
  await expect(metric.locator('.stat-value')).toHaveText('129')
  await expect(live.locator('[data-result]')).toHaveText('129 students registered.')
  const tones = preview.section('Semantic tones')
  await expect(tones.locator('.stat-icon svg').first()).toHaveCSS('width', '20px')
  await expect(tones.locator('.stat-icon svg').first()).toHaveCSS('height', '20px')
  const primary = tones.locator('.stat[data-tone="primary"] .stat-value')
  const danger = tones.locator('.stat[data-tone="danger"] .stat-value')
  await page.getByRole('combobox', { name: 'Theme', exact: true }).selectOption('dark')
  const dark = await primary.evaluate(node => getComputedStyle(node).color)
  expect(dark).not.toBe(await danger.evaluate(node => getComputedStyle(node).color))
  const darkSurface = await metric.evaluate(node => getComputedStyle(node).backgroundColor)
  await page.getByRole('combobox', { name: 'Theme', exact: true }).selectOption('light')
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
  expect(await primary.evaluate(node => getComputedStyle(node).color)).not.toBe(await danger.evaluate(node => getComputedStyle(node).color))
  expect(await metric.evaluate(node => getComputedStyle(node).backgroundColor)).not.toBe(darkSurface)
  await expect(preview.preview.locator('um-stat[disable-animation] .stat')).toHaveCSS('animation-name', 'none')
})

test('SearchInput debounces the last query, flushes Enter, and clears results with restored focus', async ({ page }) => {
  await page.clock.install({ time: new Date('2026-10-06T12:00:00Z') })
  await page.clock.pauseAt(new Date('2026-10-06T12:00:01Z'))
  const preview = new ComponentPreview(page, 'search-input')
  await preview.goto()
  const demo = preview.section('Debounced collection search')
  const input = demo.getByRole('searchbox', { name: 'Search courses', exact: true })
  const result = demo.locator('[data-search-result]')
  const courses = demo.locator('[data-courses] > li')
  await expect(courses).toHaveCount(4)
  await input.fill('program')
  await expect(result).toHaveText('Searching for “program”…')
  await page.clock.fastForward(299)
  await expect(courses).toHaveCount(4)
  await input.fill('programming')
  await page.clock.fastForward(299)
  await expect(courses).toHaveCount(4)
  await page.clock.fastForward(1)
  await expect(courses).toHaveText(['Introduction to Programming'])
  await expect(result).toHaveText('1 courses match “programming”.')
  await input.fill('design')
  await input.press('Enter')
  await expect(courses).toHaveText(['Database Design', 'Interaction Design'])
  await demo.getByRole('button', { name: 'Clear Search courses' }).click()
  await expect(input).toHaveValue('')
  await expect(input).toBeFocused()
  await expect(courses).toHaveCount(4)
  await page.clock.fastForward(500)
  await expect(result).toHaveText('Showing all courses.')
  await expect(demo.locator('.search-input-clear')).toBeHidden()
  await expect(preview.preview.getByRole('searchbox', { name: 'Disabled search' })).toBeDisabled()
  await expect(preview.preview.getByRole('searchbox', { name: 'Readonly search' })).toHaveAttribute('readonly', '')
  await expect(demo.locator('.search-input-icon')).toHaveCSS('width', '24px')
  await expect(demo.locator('.search-input-clear')).toHaveCSS('width', '28px')
})

test('CopyButton copies through the real browser clipboard and resets accessible feedback', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  const preview = new ComponentPreview(page, 'copy-button')
  await preview.goto()
  const demo = preview.section('Copy with status feedback')
  const button = demo.locator('um-copy-button[data-demo="copy"] button')
  const copied = 'https://umsystem.example/courses/programming'
  await expect(button).toHaveAccessibleName('Copy course link')
  await expect(button).toHaveCSS('border-top-width', '0px')
  await button.click()
  await expect(button).toHaveAccessibleName('Link copied')
  await expect(button).toHaveAttribute('data-state', 'copied')
  await expect(demo.locator('.copy-button-status')).toHaveText('Link copied')
  await expect(demo.locator('[data-result]')).toHaveText(`Copied: ${copied}`)
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(copied)
  const destination = demo.getByRole('textbox', { name: 'Paste the copied link' })
  await destination.focus()
  await destination.press('ControlOrMeta+V')
  await expect(destination).toHaveValue(copied)
  await expect(button).toHaveAccessibleName('Copy course link')
  await expect(button).toHaveAttribute('data-state', 'idle')
  await expect(preview.preview.getByRole('button', { name: 'Disabled', exact: true })).toBeDisabled()
  await expect(preview.preview.getByRole('button', { name: 'Copy course code' })).toHaveAttribute('data-icon-only', '')
})

test('Stepper keeps active progress, keyboard selection and disabled validation steps synchronized', async ({ page }) => {
  const preview = new ComponentPreview(page, 'stepper')
  await preview.goto()
  const demo = preview.section('Interactive course setup')
  const nav = demo.getByRole('navigation', { name: 'Course setup', exact: true })
  const details = nav.getByRole('button', { name: 'Step 1: Course details', exact: true })
  const students = nav.getByRole('button', { name: 'Step 2: Students', exact: true })
  const review = nav.getByRole('button', { name: 'Step 3: Review', exact: true })
  await expect(details).toHaveAttribute('aria-current', 'step')
  await expect(demo.getByRole('button', { name: 'Previous', exact: true })).toBeDisabled()
  await expect(details.locator('.stepper-circle')).toHaveCSS('width', '48px')
  await expect(details.locator('.stepper-icon svg')).toHaveCSS('width', '24px')
  await expect(details.locator('.stepper-icon svg')).toHaveCSS('height', '24px')
  await expect(details.locator('.stepper-pulse')).toHaveCSS('animation-name', 'um-stepper-ping')
  await expect(details.locator('.stepper-pulse')).toHaveCSS('animation-iteration-count', '3')
  const connectors = nav.locator('.stepper-connector')
  await expect(connectors.nth(0)).toHaveCSS('display', 'block')
  await expect(connectors.nth(1)).toHaveCSS('display', 'block')
  await expect(connectors.nth(2)).toHaveCSS('display', 'none')
  await details.focus()
  await details.press('ArrowRight')
  await expect(students).toBeFocused()
  await expect(students).toHaveAttribute('aria-current', 'step')
  await expect(details).not.toHaveAttribute('aria-current')
  await expect(nav.locator('.stepper-item').first()).toHaveAttribute('data-completed', 'true')
  await expect(nav.locator('.stepper-trigger[tabindex="0"]')).toHaveCount(1)
  await expect(demo.locator('[data-result]')).toHaveText('Current step: Students')
  await demo.getByRole('button', { name: 'Next', exact: true }).click()
  await expect(review).toHaveAttribute('aria-current', 'step')
  await expect(demo.getByRole('button', { name: 'Next', exact: true })).toBeDisabled()
  await demo.getByRole('button', { name: 'Previous', exact: true }).click()
  await expect(students).toHaveAttribute('aria-current', 'step')
  const validation = preview.preview.getByRole('navigation', { name: 'Enrollment validation' })
  await expect(validation.getByRole('button', { name: 'Step 3: Review' })).toBeDisabled()
  await expect(validation.getByRole('button', { name: 'Step 2: Students' })).toHaveAccessibleDescription('Choose at least one student')
  for (const button of await preview.preview.getByRole('navigation', { name: 'Disabled course setup' }).getByRole('button').all()) {
    await expect(button).toBeDisabled()
  }
  const vertical = preview.preview.getByRole('navigation', { name: 'Vertical course setup' })
  const verticalStudents = vertical.getByRole('button', { name: 'Step 2: Students' })
  await verticalStudents.focus()
  await verticalStudents.press('ArrowDown')
  await expect(vertical.getByRole('button', { name: 'Step 3: Review' })).toBeFocused()
  await expect(vertical.getByRole('button', { name: 'Step 3: Review' })).toHaveAttribute('aria-current', 'step')
})

test('NavLink changes the active page through mouse and keyboard and blocks disabled navigation', async ({ page }) => {
  const preview = new ComponentPreview(page, 'nav-link')
  await preview.goto()
  const section = preview.section('Navigation with an explicit active page')
  const nav = section.getByRole('navigation', { name: 'Course sections' })
  const overview = nav.getByRole('link', { name: 'Overview', exact: true })
  const students = nav.getByRole('link', { name: 'Students 128', exact: true })
  const reviews = nav.getByRole('link', { name: 'Reviews 3 pending', exact: true })
  await expect(overview).toHaveAttribute('aria-current', 'page')
  await expect(overview).toHaveCSS('gap', '12px')
  await expect(overview).toHaveCSS('font-weight', '600')
  await expect(overview.locator('.nav-link-icon svg')).toHaveCSS('width', '24px')
  await expect(overview.locator('.nav-link-icon svg')).toHaveCSS('height', '24px')
  const inactiveSurface = await students.evaluate(node => getComputedStyle(node).backgroundColor)
  await students.click()
  await expect(students).toHaveAttribute('aria-current', 'page')
  await expect(overview).not.toHaveAttribute('aria-current')
  await expect(section.locator('[data-result]')).toHaveText('Active page: Students')
  await expect.poll(() => students.evaluate(node => getComputedStyle(node).backgroundColor)).not.toBe(inactiveSurface)
  await reviews.focus()
  await reviews.press('Enter')
  await expect(reviews).toHaveAttribute('aria-current', 'page')
  await expect(section.locator('[data-result]')).toHaveText('Active page: Reviews')
  const disabled = nav.locator('[aria-disabled="true"]')
  await expect(disabled).toHaveText('Restricted section')
  await expect(disabled).toHaveAttribute('tabindex', '-1')
  await expect(disabled).not.toHaveAttribute('href')
  await disabled.click({ force: true })
  await expect(section.locator('[data-result]')).toHaveText('Active page: Reviews')
  await expect(page).toHaveURL(/#nav-link$/)
  await expect(preview.section('Rich label and content').getByRole('link', { name: 'My teaching profile' })).toBeVisible()
  await expect(preview.section('Motion disabled').locator('.nav-link')).toHaveCSS('transition-duration', '0s')
})

test('Spinner uses real rotating keyframes and honors reduced motion', async ({ page }) => {
  const preview = new ComponentPreview(page, 'spinner')
  await preview.goto()
  const spinner = preview.preview.locator('.spinner:not([data-variant])').first()
  await expect(spinner).toBeVisible()
  const motion = await spinner.evaluate(node => {
    const animation = node.getAnimations({ subtree: true }).find(animation => animation instanceof CSSAnimation && animation.animationName === 'um-spinner-spin')
    return {
      name: getComputedStyle(node, '::before').animationName,
      frames: animation?.effect instanceof KeyframeEffect
        ? animation.effect.getKeyframes().map(frame => frame.transform)
        : undefined,
    }
  })
  expect(motion.name).toBe('um-spinner-spin')
  expect(motion.frames).toEqual(['rotate(0deg)', 'rotate(360deg)'])
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect.poll(() => spinner.evaluate(node => getComputedStyle(node, '::before').animationName)).toBe('none')
  for (const selector of ['.spinner-wave-bar', '.spinner-dot']) {
    await expect(preview.preview.locator(selector).first()).toHaveCSS('animation-name', 'none')
  }
})

test('new component entrance and interaction motion is suppressed by reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  const cases = [
    ['empty-state', '.empty-state', 'animation-name', 'none'],
    ['stat', '.stat', 'animation-name', 'none'],
    ['search-input', '.search-input-wrapper .input-field-wrapper', 'transition-duration', '0s'],
    ['copy-button', '.copy-button-icon', 'transition-duration', '0s'],
    ['stepper', '.stepper-pulse', 'animation-name', 'none'],
    ['nav-link', '.nav-link', 'transition-duration', '0s'],
  ] as const
  for (const [slug, selector, property, value] of cases) {
    const preview = new ComponentPreview(page, slug)
    await preview.goto()
    await expect(preview.preview.locator(selector).first()).toHaveCSS(property, value)
  }
})

test('six new component demos fit a narrow mobile viewport without horizontal overflow', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  for (const slug of ['empty-state', 'stat', 'search-input', 'copy-button', 'stepper', 'nav-link']) {
    const preview = new ComponentPreview(page, slug)
    await preview.goto()
    await expect(preview.preview.locator(`um-${slug}`).first()).toBeVisible()
    if (slug === 'stat' || slug === 'stepper') {
      const icon = preview.preview.locator(slug === 'stat' ? '.stat-icon svg' : '.stepper-icon svg').first()
      await expect(icon).toHaveCSS('width', slug === 'stat' ? '16px' : '20px')
      await expect(icon).toHaveCSS('height', slug === 'stat' ? '16px' : '20px')
    }
    const layout = await preview.preview.evaluate(node => {
      const rect = node.getBoundingClientRect()
      return { left: rect.left, right: rect.right, width: node.clientWidth, contentWidth: node.scrollWidth }
    })
    const headerBounds = await page.locator('.page__header-top').evaluate(node =>
      [...node.children].map(child => ({ left: child.getBoundingClientRect().left, right: child.getBoundingClientRect().right })))
    for (const bounds of headerBounds) {
      expect(bounds.left, `${slug} header starts inside viewport`).toBeGreaterThanOrEqual(0)
      expect(bounds.right, `${slug} header ends inside viewport`).toBeLessThanOrEqual(390)
    }
    expect(layout.left, `${slug} starts inside the viewport`).toBeGreaterThanOrEqual(0)
    expect(layout.right, `${slug} ends inside the viewport`).toBeLessThanOrEqual(390)
    expect(layout.contentWidth, `${slug} has no horizontal overflow`).toBeLessThanOrEqual(layout.width + 1)
  }
})
