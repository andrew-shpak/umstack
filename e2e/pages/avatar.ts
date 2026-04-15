import type { Page } from '@playwright/test'
import { ComponentPreview } from './component-preview'

export class AvatarPage extends ComponentPreview {
  readonly avatars = this.preview.locator('.avatar')
  readonly avatarGroup = this.preview.locator('.avatar-group')
  readonly avatarImg = this.preview.locator('.avatar-img')
  readonly avatarName = this.preview.locator('.avatar-name')

  constructor(page: Page) {
    super(page, 'avatar')
  }
}
