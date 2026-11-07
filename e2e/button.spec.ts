import { test, expect } from '@playwright/test'
import type { Page } from '@playwright/test'
import { ButtonPage } from './pages/button'

test.describe('Button', () => {
  let button: ButtonPage

  test.beforeEach(async ({ page }) => {
    button = new ButtonPage(page)
    await button.goto()
  })

  test('renders all 7 variant buttons', async () => {
    await expect(button.variants).toHaveCount(7)
  })

  test('renders solid buttons in all 6 colors', async () => {
    const solidColors = button.preview
      .locator('.showcase__section', { hasText: 'Colors - solid' })
      .locator('.btn[data-variant="solid"]')
    await expect(solidColors).toHaveCount(6)
  })

  test('renders loading button with aria-busy', async () => {
    await expect(button.loadingButton).toHaveAttribute('aria-busy', 'true')
  })

  test('renders disabled button', async () => {
    await expect(button.disabledButton).toBeDisabled()
  })

  test('button group renders 3 buttons', async () => {
    const groupButtons = button.buttonGroup.locator('um-button')
    await expect(groupButtons).toHaveCount(3)
  })

  test('names icon-only buttons from the host aria-label', async () => {
    await expect(button.section('Icon only').getByRole('button', { name: 'close', exact: true })).toHaveCount(3)
  })
})

/** Mounts a fixture outside the preview so playground re-renders cannot replace it. */
async function fixture(page: Page, html: string) {
  await page.evaluate((markup) => {
    const host = document.createElement('div')
    host.id = 'button-fixture'
    host.innerHTML = markup
    document.body.append(host)
  }, html)
  return page.locator('#button-fixture')
}

test.describe('Button native semantics in the browser', () => {
  test.beforeEach(async ({ page }) => {
    await new ButtonPage(page).goto()
  })

  test('submits only with type="submit", sends the submitter value and resets with type="reset"', async ({ page }) => {
    const host = await fixture(page, `<form id="f">
      <input name="title" value="Draft" aria-label="Title">
      <um-button>Preview</um-button>
      <um-button type="submit" name="intent" value="publish">Publish</um-button>
      <um-button type="reset">Reset</um-button>
      <output></output>
    </form>`)
    await page.evaluate(() => {
      const form = document.querySelector<HTMLFormElement>('#f')!
      form.addEventListener('submit', (event) => {
        event.preventDefault()
        const data = new FormData(form, event.submitter)
        form.querySelector('output')!.textContent = `${data.get('title')}|${data.get('intent')}`
      })
    })
    await host.getByRole('button', { name: 'Preview' }).click()
    await expect(host.locator('output')).toHaveText('')
    await host.getByRole('button', { name: 'Publish' }).click()
    await expect(host.locator('output')).toHaveText('Draft|publish')
    await host.getByRole('textbox', { name: 'Title' }).fill('Changed')
    await host.getByRole('button', { name: 'Reset' }).click()
    await expect(host.getByRole('textbox', { name: 'Title' })).toHaveValue('Draft')
  })

  test('keeps the focused control across non-disabling changes and the same node across loading', async ({ page }) => {
    const host = await fixture(page, '<um-button id="save">Save</um-button>')
    const save = host.getByRole('button', { name: 'Save' })
    await save.focus()
    await page.evaluate(() => {
      const el = document.querySelector('#save')!
      ;(window as unknown as { saveNode: Element }).saveNode = el.querySelector('.btn')!
      el.setAttribute('variant', 'bordered')
      el.setAttribute('title', 'Save draft')
    })
    await expect(save).toBeFocused()
    await expect(save).toHaveAttribute('data-variant', 'bordered')
    await page.evaluate(() => document.querySelector('#save')!.setAttribute('loading', ''))
    await expect(save).toBeDisabled()
    await page.evaluate(() => document.querySelector('#save')!.removeAttribute('loading'))
    await expect(save).toBeEnabled()
    expect(await page.evaluate(() =>
      document.querySelector('#save .btn') === (window as unknown as { saveNode: Element }).saveNode)).toBe(true)
  })

  test('removes disabled links from navigation and restores them', async ({ page }) => {
    const host = await fixture(page, '<um-button id="nav" href="#disabled-target" disabled>Docs</um-button>')
    await expect(host.getByRole('link', { name: 'Docs' })).toHaveCount(0)
    await page.evaluate(() => (document.querySelector('#nav .btn') as HTMLElement).click())
    expect(new URL(page.url()).hash).not.toBe('#disabled-target')
    await page.evaluate(() => document.querySelector('#nav')!.removeAttribute('disabled'))
    await expect(host.getByRole('link', { name: 'Docs' })).toHaveAttribute('href', '#disabled-target')
  })

  test('passes group appearance and disabled state to grouped buttons', async ({ page }) => {
    const host = await fixture(page, `<um-button-group id="g" variant="bordered" color="primary" size="sm">
      <um-button>One</um-button><um-button variant="solid">Two</um-button>
    </um-button-group>`)
    await expect(host.getByRole('group')).toBeVisible()
    await expect(host.getByRole('button', { name: 'One' })).toHaveAttribute('data-variant', 'bordered')
    await expect(host.getByRole('button', { name: 'One' })).toHaveAttribute('data-size', 'sm')
    await expect(host.getByRole('button', { name: 'Two' })).toHaveAttribute('data-variant', 'solid')
    await expect(host.getByRole('button', { name: 'Two' })).toHaveAttribute('data-color', 'primary')
    await page.evaluate(() => document.querySelector('#g')!.setAttribute('disabled', ''))
    await expect(host.getByRole('button', { name: 'One' })).toBeDisabled()
    await expect(host.getByRole('button', { name: 'Two' })).toBeDisabled()
  })
})
