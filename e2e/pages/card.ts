import type { Page } from '@playwright/test'
import { ComponentPreview } from './component-preview'

export class CardPage extends ComponentPreview {
  readonly cards = this.preview.locator('um-card')
  readonly cardHeader = this.section('With header/body/footer').locator('um-card-header')
  readonly cardBody = this.section('With header/body/footer').locator('um-card-body')
  readonly cardFooter = this.section('With header/body/footer').locator('um-card-footer')

  constructor(page: Page) {
    super(page, 'card')
  }
}
