import { test, expect } from '@playwright/test'
import type { Page } from '@playwright/test'
import { RadioPage } from './pages/radio'

async function mountFixture(page: Page, markup: string) {
  await page.locator('.preview__mount').evaluate((mount, html) => {
    const host = document.createElement('div')
    host.id = 'radio-fixture'
    host.innerHTML = html
    mount.prepend(host)
  }, markup)
  return page.locator('#radio-fixture')
}

test.describe('Radio', () => {
  let radio: RadioPage

  test.beforeEach(async ({ page }) => {
    radio = new RadioPage(page)
    await radio.goto()
  })

  test('renders radio group with multiple options', async () => {
    const radios = radio.radioGroup.locator('um-radio')
    await expect(radios).toHaveCount(3)
  })

  test('clicking a radio selects it', async () => {
    await radio.selectOption(1)
    await expect(radio.secondRadio).toBeChecked()
  })

  test('only one radio can be selected at a time', async () => {
    await expect(radio.firstRadio).toBeChecked()
    await radio.selectOption(1)
    await expect(radio.secondRadio).toBeChecked()
    await expect(radio.firstRadio).not.toBeChecked()
  })

  test('exposes radiogroup orientation to assistive tech', async () => {
    await expect(radio.radioGroup.getByRole('radiogroup')).toHaveAttribute('aria-orientation', 'vertical')
    await expect(radio.preview.locator('um-radio-group[name="size"] [role="radiogroup"]')).toHaveAttribute('aria-orientation', 'horizontal')
  })

  test('arrow keys move the selection and emit one change per move', async () => {
    const changes = await radio.radioGroup.evaluate(group => {
      const values: string[] = []
      group.addEventListener('um-change', event => values.push((event as CustomEvent).detail.value))
      ;(window as unknown as { __radioChanges: string[] }).__radioChanges = values
      return values.length
    })
    expect(changes).toBe(0)
    await radio.firstRadio.focus()
    await radio.firstRadio.press('ArrowDown')
    await expect(radio.secondRadio).toBeChecked()
    await expect(radio.secondRadio).toBeFocused()
    await radio.secondRadio.press('ArrowDown')
    await expect(radio.radioGroup.locator('um-radio').nth(2).locator('input')).toBeChecked()
    expect(await radio.page.evaluate(() => (window as unknown as { __radioChanges: string[] }).__radioChanges)).toEqual(['banana', 'cherry'])
  })

  test('preserves the selection and focus through group and child appearance changes', async () => {
    await radio.selectOption(1)
    await radio.secondRadio.focus()
    await radio.radioGroup.evaluate(group => {
      group.setAttribute('color', 'danger')
      group.querySelector('um-radio')!.setAttribute('description', 'Crunchy')
    })
    await expect(radio.secondRadio).toBeChecked()
    await expect(radio.firstRadio).not.toBeChecked()
    await expect(radio.secondRadio).toBeFocused()
    await expect(radio.radioGroup.locator('.radio-description').first()).toHaveText('Crunchy')
  })

  test('native form reset, live group state and reconnect keep a single working wrapper', async ({ page }) => {
    const fixture = await mountFixture(page, `<form><um-radio-group name="tier" value="free">
      <um-radio value="free">Free</um-radio><um-radio value="pro">Pro <strong>plan</strong></um-radio>
    </um-radio-group></form>`)
    const form = fixture.locator('form')
    const inputs = fixture.locator('input[type="radio"]')
    await expect(inputs.nth(0)).toBeChecked()
    await fixture.getByText('Pro plan').click()
    await expect(inputs.nth(1)).toBeChecked()
    await form.evaluate((node: HTMLFormElement) => node.reset())
    await expect(inputs.nth(0)).toBeChecked()

    const group = fixture.locator('um-radio-group')
    await group.evaluate(node => { node.setAttribute('disabled', ''); node.setAttribute('required', '') })
    await expect(inputs.nth(0)).toBeDisabled()
    await expect(group.getByRole('radiogroup')).toHaveAttribute('aria-disabled', 'true')
    await group.evaluate(node => { node.removeAttribute('disabled'); node.setAttribute('value', 'pro') })
    await expect(inputs.nth(1)).toBeChecked()
    expect(await form.evaluate((node: HTMLFormElement) => new FormData(node).getAll('tier'))).toEqual(['pro'])

    await group.evaluate(node => { const parent = node.parentElement!; node.remove(); parent.append(node) })
    await expect(fixture.locator('.radio-group')).toHaveCount(1)
    await expect(inputs.nth(1)).toBeChecked()
    await expect(fixture.locator('.radio-label strong')).toHaveText('plan')
  })
})
