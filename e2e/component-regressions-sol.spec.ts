import { test, expect, type Page } from '@playwright/test'

/** Browser regressions against the same built web components used by the playground. */
async function setup(page: Page, markup: string) {
  await page.goto('/')
  await page.waitForFunction(() => customElements.get('um-input') !== undefined)
  await page.evaluate((html) => {
    const host = document.createElement('div')
    host.id = 'sol-host'
    host.innerHTML = html
    document.body.replaceChildren(host)
  }, markup)
}

test.describe('NumberInput built-package regressions', () => {
  test('keeps typed draft, caret and focus while validation rerenders the field', async ({ page }) => {
    await setup(page, '<um-number-input value="2" label="Quantity"></um-number-input>')
    const input = page.getByLabel('Quantity')
    await input.fill('12.50')
    await input.evaluate((el: HTMLInputElement) => el.setSelectionRange(2, 4))
    await page.locator('um-number-input').evaluate(el => el.setAttribute('error-message', 'Check quantity'))
    await expect(input).toHaveValue('12.50')
    await expect(input).toBeFocused()
    await expect(input).toHaveAttribute('aria-invalid', 'true')
    expect(await input.evaluate((el: HTMLInputElement) => [el.selectionStart, el.selectionEnd])).toEqual([2, 4])
    await page.keyboard.type('9')
    await expect(input).toHaveValue('1290')
  })

  test('steps with stepper buttons and arrow keys without float artifacts and within bounds', async ({ page }) => {
    await setup(page, '<um-number-input label="Rate" value="0.1" step="0.2" min="0" max="0.7"></um-number-input>')
    const input = page.getByLabel('Rate')
    await page.getByRole('button', { name: 'Increase value' }).click()
    await expect(input).toHaveValue('0.3')
    await expect(input).toBeFocused()
    await page.keyboard.press('ArrowUp')
    await expect(input).toHaveValue('0.5')
    await page.keyboard.press('ArrowUp')
    await page.keyboard.press('ArrowUp')
    await expect(input).toHaveValue('0.7')
    await page.keyboard.press('ArrowDown')
    await expect(input).toHaveValue('0.5')
    await page.getByRole('button', { name: 'Decrease value' }).click()
    await page.getByRole('button', { name: 'Decrease value' }).click()
    await page.getByRole('button', { name: 'Decrease value' }).click()
    await expect(input).toHaveValue('0')
  })

  test('starts stepping from zero inside a negative range and blocks readonly keyboard stepping', async ({ page }) => {
    await setup(page, `
      <um-number-input label="Offset" value="0" min="-10"></um-number-input>
      <um-number-input label="Locked" value="4" readonly></um-number-input>`)
    await page.getByRole('button', { name: 'Increase value' }).click()
    await expect(page.getByLabel('Offset')).toHaveValue('1')
    const locked = page.getByLabel('Locked')
    await locked.focus()
    await page.keyboard.press('ArrowUp')
    await expect(locked).toHaveValue('4')
  })

  test('submits the edited value and restores the initial value on native reset after rerender', async ({ page }) => {
    await setup(page, '<form><um-number-input name="quantity" label="Qty" value="3"></um-number-input><button type="reset">Reset</button></form>')
    const input = page.getByLabel('Qty')
    await input.fill('8')
    await page.locator('um-number-input').evaluate(el => el.setAttribute('size', 'lg'))
    expect(await page.locator('form').evaluate((form: HTMLFormElement) => new FormData(form).get('quantity'))).toBe('8')
    await page.getByRole('button', { name: 'Reset' }).click()
    await expect(input).toHaveValue('3')
  })
})

test.describe('Input built-package regressions', () => {
  test('keeps its label association and typed text across rerenders and resets natively', async ({ page }) => {
    await setup(page, '<form><um-input name="query" label="Query" value="initial"></um-input><button type="reset">Reset</button></form>')
    const input = page.getByLabel('Query')
    await input.fill('edited')
    await page.locator('um-input').evaluate(el => el.setAttribute('error-message', 'Try another query'))
    await expect(input).toHaveValue('edited')
    await expect(input).toBeFocused()
    await expect(input).toHaveAttribute('aria-invalid', 'true')
    await page.getByRole('button', { name: 'Reset' }).click()
    await expect(input).toHaveValue('initial')
  })

  test('emits exactly one change per edit and clear after presentation rerenders', async ({ page }) => {
    await setup(page, '<um-input label="Name" value="a"></um-input>')
    await page.evaluate(() => {
      const el = document.querySelector('um-input')!
      ;(window as unknown as { solChanges: string[] }).solChanges = []
      el.addEventListener('um-value-change', e => (window as unknown as { solChanges: string[] }).solChanges.push((e as CustomEvent).detail.value))
      el.setAttribute('size', 'lg')
      el.setAttribute('color', 'primary')
    })
    const input = page.getByLabel('Name')
    await input.press('End')
    await page.keyboard.type('b')
    await page.getByRole('button', { name: 'Clear input' }).click({ force: true })
    expect(await page.evaluate(() => (window as unknown as { solChanges: string[] }).solChanges)).toEqual(['ab', ''])
    await expect(input).toBeFocused()
  })
})

test.describe('InputOTP built-package regressions', () => {
  test('auto-advances while typing and keeps digits through size and length changes', async ({ page }) => {
    await setup(page, '<um-input-otp length="4"></um-input-otp>')
    const cells = page.locator('um-input-otp .input-otp-cell')
    await cells.first().click()
    await page.keyboard.type('12')
    await expect(cells.nth(2)).toBeFocused()
    await page.locator('um-input-otp').evaluate(el => el.setAttribute('size', 'lg'))
    await page.locator('um-input-otp').evaluate(el => el.setAttribute('length', '6'))
    await expect(cells).toHaveCount(6)
    await expect(cells.nth(0)).toHaveValue('1')
    await expect(cells.nth(1)).toHaveValue('2')
    await expect(cells.nth(2)).toHaveValue('')
  })

  test('pastes sanitized digits, ignores digit-free paste and clears with Backspace', async ({ page }) => {
    await setup(page, '<um-input-otp length="4"></um-input-otp>')
    const cells = page.locator('um-input-otp .input-otp-cell')
    const paste = (index: number, text: string) => cells.nth(index).evaluate((el, value) => {
      const data = new DataTransfer()
      data.setData('text', value)
      el.dispatchEvent(new ClipboardEvent('paste', { clipboardData: data, bubbles: true, cancelable: true }))
    }, text)
    await paste(0, '1-2 3')
    await expect(cells.nth(0)).toHaveValue('1')
    await expect(cells.nth(2)).toHaveValue('3')
    await expect(cells.nth(3)).toBeFocused()
    await paste(0, 'words')
    await expect(cells.nth(0)).toHaveValue('1')
    await cells.nth(2).focus()
    await page.keyboard.press('Backspace')
    await expect(cells.nth(2)).toHaveValue('')
    await expect(cells.nth(1)).toHaveValue('2')
  })

  test('rejects edits and paste while readonly', async ({ page }) => {
    await setup(page, '<um-input-otp length="4" value="1234" readonly></um-input-otp>')
    const cells = page.locator('um-input-otp .input-otp-cell')
    await cells.nth(1).focus()
    await page.keyboard.press('Backspace')
    await page.keyboard.type('9')
    await cells.nth(0).evaluate(el => {
      const data = new DataTransfer()
      data.setData('text', '9876')
      el.dispatchEvent(new ClipboardEvent('paste', { clipboardData: data, bubbles: true, cancelable: true }))
    })
    await expect(cells.nth(0)).toHaveValue('1')
    await expect(cells.nth(1)).toHaveValue('2')
    await expect(page.locator('um-input-otp .input-otp')).toHaveAttribute('data-readonly', 'true')
  })
})
