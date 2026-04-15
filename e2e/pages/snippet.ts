import type { Page } from '@playwright/test'
import { ComponentPreview } from './component-preview'

export class SnippetPage extends ComponentPreview {
  readonly snippet = this.preview.locator('.snippet')
  readonly copyButton = this.preview.locator('.snippet-copy')

  constructor(page: Page) {
    super(page, 'snippet')
  }
}
