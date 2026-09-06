import { expect, test } from '@playwright/test'
import { ComponentPreview } from './pages/component-preview'

test('User preserves a focused profile link and loaded image during identity and style updates', async ({ page }) => {
  const preview = new ComponentPreview(page, 'user')
  await preview.goto()
  const user = preview.preview.locator('#user-profile')
  const avatar = user.locator('.avatar')
  await expect(avatar).toHaveAttribute('data-image-state', 'loaded')
  await user.locator('.user').focus()
  await page.keyboard.press('Tab')
  const link = user.getByRole('link', { name: 'View profile' })
  await expect(link).toBeFocused()
  const image = await user.locator('img').elementHandle()
  await user.evaluate(node => { node.setAttribute('name', 'Katherine Johnson'); node.setAttribute('avatar-color', 'success'); node.setAttribute('avatar-size', 'lg') })
  await expect(user.locator('.user-name')).toHaveText('Katherine Johnson')
  await expect(link).toBeFocused()
  expect(await image!.evaluate(node => node.isConnected && node === document.querySelector('#user-profile img'))).toBe(true)
  await expect(avatar).toHaveCSS('width', '56px')
  await expect(avatar).toHaveAttribute('aria-hidden', 'true')
  await link.click()
  await expect(preview.preview.locator('#user-action')).toHaveText('Profile opened')
  await expect(user.getByText('Online', { exact: true })).toBeVisible()
})

test('User recovers failed portraits and restores initials when the source is removed', async ({ page }) => {
  const preview = new ComponentPreview(page, 'user')
  await preview.goto()
  const user = preview.preview.locator('#user-fallback')
  await expect(user.locator('.avatar')).toHaveAttribute('data-image-state', 'error')
  await expect(user.locator('.avatar-name')).toBeVisible()
  await expect(user.locator('.avatar-name')).toHaveText('GH')
  await preview.preview.getByRole('button', { name: 'Load portrait', exact: true }).click()
  await expect(user.locator('.avatar')).toHaveAttribute('data-image-state', 'loaded')
  await expect(user.locator('img')).toBeVisible()
  expect(await user.locator('img').evaluate(node => node.complete && node.naturalWidth > 0)).toBe(true)
  await expect(user.locator('.avatar-name')).toBeHidden()
  await user.evaluate(node => node.removeAttribute('avatar-src'))
  await expect(user.locator('.avatar-name')).toBeVisible()
  await expect(user.locator('img')).toBeHidden()
})

test('User retains slotted content and handlers through reconnects and adopts a custom avatar', async ({ page }) => {
  const preview = new ComponentPreview(page, 'user')
  await preview.goto()
  const user = preview.preview.locator('#user-profile')
  await user.evaluate(node => {
    const parent = node.parentNode!
    node.remove()
    parent.append(node)
    const avatar = document.createElement('span')
    avatar.slot = 'avatar'
    avatar.setAttribute('role', 'img')
    avatar.setAttribute('aria-label', 'Team crest')
    avatar.textContent = '★'
    node.append(avatar)
    const name = document.createElement('strong')
    name.slot = 'name'
    name.textContent = 'Research team'
    node.append(name)
  })
  await expect(user.locator('.user-name')).toHaveText('Research team')
  await expect(user.locator('.avatar')).toBeHidden()
  await expect(user.getByRole('img', { name: 'Team crest' })).toBeVisible()
  await user.getByRole('link', { name: 'View profile' }).click()
  await expect(preview.preview.locator('#user-action')).toHaveText('Profile opened')
  await user.locator('[slot="avatar"]').evaluate(node => node.remove())
  await expect(user.locator('.avatar')).toBeVisible()
  await user.evaluate(node => { node.removeAttribute('avatar-src'); node.setAttribute('disabled', '') })
  await expect(user.locator('.avatar-name')).toHaveText('RT')
  await expect(user.locator('.user')).not.toHaveAttribute('tabindex')
})
