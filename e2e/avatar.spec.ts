import { test, expect } from '@playwright/test'
import { AvatarPage } from './pages/avatar'

test.describe('Avatar', () => {
  let avatar: AvatarPage

  test.beforeEach(async ({ page }) => {
    avatar = new AvatarPage(page)
    await avatar.goto()
  })

  test('renders avatars', async () => {
    await expect(avatar.avatars.first()).toBeVisible()
  })

  test('shows initials when name is provided', async () => {
    const nameElements = avatar.avatarName.filter({ hasText: /\w+/ })
    await expect(nameElements.first()).toHaveText('JD')
  })

  test('avatar group displays multiple avatars', async () => {
    await expect(avatar.avatarGroup).toHaveCount(1)
    const groupAvatars = avatar.avatarGroup.locator('.avatar')
    const count = await groupAvatars.count()
    expect(count).toBeGreaterThanOrEqual(2)
  })
})
