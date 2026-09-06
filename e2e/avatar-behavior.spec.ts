import { expect, test } from '@playwright/test'
import { ComponentPreview } from './pages/component-preview'

test('Avatar shows initials while loading, keeps the loaded request during updates, and handles cached reconnects', async ({ page }) => {
  let release!: () => void
  const gate = new Promise<void>(resolve => { release = resolve })
  let requests = 0
  await page.route('**/avatar-demo.svg', async route => { requests++; await gate; await route.continue() })
  await page.goto('/#avatar', { waitUntil: 'domcontentloaded' })
  const avatar = page.locator('#avatar-image')
  await expect(avatar.locator('.avatar')).toHaveAttribute('data-image-state', 'loading')
  await expect(avatar.locator('.avatar-name')).toBeVisible()
  await expect(avatar.locator('.avatar-name')).toHaveText('AL')
  await expect(avatar.getByRole('img', { name: 'User avatar' })).toHaveCount(1)
  release()
  await expect(avatar.locator('.avatar')).toHaveAttribute('data-image-state', 'loaded')
  await expect(avatar.locator('.avatar-img')).toBeVisible()
  await expect(avatar.locator('.avatar-name')).toBeHidden()
  const loadedRequests = requests
  const image = await avatar.locator('img').elementHandle()
  await avatar.evaluate(node => { node.setAttribute('size', 'md'); node.setAttribute('color', 'warning'); node.setAttribute('focusable', '') })
  await expect(avatar.locator('.avatar')).toHaveCSS('width', '40px')
  expect(requests).toBe(loadedRequests)
  await avatar.locator('.avatar').focus()
  await expect(avatar.getByRole('img', { name: 'User avatar' })).toBeFocused()
  await avatar.evaluate(node => { const parent = node.parentNode!; node.remove(); parent.append(node) })
  expect(await image!.evaluate(node => node.isConnected && node.complete && node.naturalWidth > 0)).toBe(true)
  await expect(avatar.locator('.avatar-name')).toBeHidden()
})

test('Avatar recovers from a failed image and supports custom and default fallbacks', async ({ page }) => {
  const preview = new ComponentPreview(page, 'avatar')
  await preview.goto()
  const avatar = preview.preview.locator('#avatar-fallback')
  await expect(avatar.locator('.avatar')).toHaveAttribute('data-image-state', 'error')
  await expect(avatar.getByRole('img', { name: 'Élodie Smith' })).toHaveCount(1)
  await expect(avatar.locator('.avatar-name')).toHaveText('ÉS')
  await expect(avatar.locator('.avatar-name')).toBeVisible()
  await preview.preview.getByRole('button', { name: 'Load portrait' }).click()
  await expect(avatar.locator('.avatar')).toHaveAttribute('data-image-state', 'loaded')
  await expect(avatar.locator('img')).toBeVisible()
  await expect(avatar.locator('.avatar-name')).toBeHidden()
  await expect(preview.preview.getByRole('img', { name: 'Custom fallback', exact: true })).toHaveText('Guest')
  await expect(preview.preview.locator('.avatar-icon svg').last()).toBeVisible()
  await avatar.evaluate(node => node.setAttribute('src', 'data:image/png;base64,invalid'))
  await expect(avatar.locator('.avatar')).toHaveAttribute('data-image-state', 'error')
  await expect(avatar.locator('.avatar-name')).toBeVisible()
})

test('AvatarGroup limits visible and accessible members, overlaps them, and expands without replacing them', async ({ page }) => {
  const preview = new ComponentPreview(page, 'avatar')
  await preview.goto()
  const group = preview.preview.getByRole('group', { name: 'Project team' })
  await expect(group.getByRole('img')).toHaveCount(4)
  await expect(group.getByRole('img', { name: '2 more users' })).toBeVisible()
  const first = (await group.locator('um-avatar').nth(0).boundingBox())!
  const second = (await group.locator('um-avatar').nth(1).boundingBox())!
  expect(second.x - first.x).toBeCloseTo(first.width - 8, 0)
  const diana = await group.locator('um-avatar').nth(3).elementHandle()
  await preview.preview.getByRole('button', { name: 'Show everyone' }).click()
  await expect(group.getByRole('img')).toHaveCount(5)
  await expect(group.getByRole('img', { name: 'Diana', exact: true })).toBeVisible()
  expect(await diana!.evaluate(node => node.isConnected)).toBe(true)
  await preview.preview.getByRole('button', { name: 'Show three' }).click()
  await preview.preview.getByRole('button', { name: 'Add member' }).click()
  await expect(group.getByRole('img', { name: '3 more users' })).toBeVisible()
  await preview.preview.locator('#avatar-team').evaluate(node => node.setAttribute('max', '0'))
  await expect(group.getByRole('img')).toHaveCount(1)
  await expect(group.getByRole('img', { name: '6 more users' })).toBeVisible()
  await expect(group.locator('.avatar-count')).toHaveCSS('margin-inline-start', '0px')
  await preview.preview.locator('#avatar-team').evaluate(node => { node.setAttribute('max', '3'); node.setAttribute('dir', 'rtl') })
  const rtlFirst = (await group.locator('um-avatar').nth(0).boundingBox())!
  const rtlSecond = (await group.locator('um-avatar').nth(1).boundingBox())!
  expect(rtlFirst.x - rtlSecond.x).toBeCloseTo(rtlFirst.width - 8, 0)
  await preview.preview.locator('#avatar-team').evaluate(node => { node.removeAttribute('max'); node.setAttribute('grid', '') })
  await expect(group.getByRole('img')).toHaveCount(6)
  await expect(group).toHaveCSS('display', 'grid')
  const third = (await group.locator('um-avatar').nth(2).boundingBox())!
  const fourth = (await group.locator('um-avatar').nth(3).boundingBox())!
  expect(fourth.y).toBeGreaterThan(third.y)
})
