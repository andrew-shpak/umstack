import { expect, test } from '@playwright/test'

for (const kind of ['modal', 'drawer', 'alert-dialog']) {
  test(`Web ${kind} preserves focus and the opener during a state-preserving DOM move`, async ({ page }) => {
    await page.goto('/#modal')
    await page.evaluate(async kind => {
      await customElements.whenDefined(`um-${kind}`)
      document.body.innerHTML = `<button id="opener">Open draft</button>
        <div id="original"><um-${kind} id="subject" aria-label="Draft" initial-focus="#note" disable-animation>
          <label>Note<input id="note"></label>
          <button type="button" data-dialog-close="saved">Save draft</button>
        </um-${kind}></div>
        <div id="destination"></div><output id="result"></output>`
      const subject = document.querySelector('#subject')!
      document.querySelector('#opener')!.addEventListener('click', () => subject.setAttribute('open', ''))
      subject.addEventListener('um-close', event => {
        const { reason, returnValue } = (event as CustomEvent).detail
        document.querySelector('#result')!.textContent = `${reason}:${returnValue}`
      })
    }, kind)

    const opener = page.getByRole('button', { name: 'Open draft' })
    await opener.click()
    const input = page.getByRole('textbox', { name: 'Note' })
    await expect(input).toBeFocused()
    await input.fill('Edited draft')
    const move = await input.evaluate((field: HTMLInputElement) => {
      field.setSelectionRange(1, 6)
      const subject = document.querySelector('#subject')!
      document.querySelector('#destination')!.moveBefore(subject, null)
      return { focused: field === document.activeElement, selection: [field.selectionStart, field.selectionEnd] }
    })
    expect(move).toEqual({ focused: true, selection: [1, 6] })
    await expect(page.locator('#destination > #subject > dialog:modal')).toHaveCount(1)
    await expect(input).toHaveValue('Edited draft')
    await page.getByRole('button', { name: 'Save draft' }).click()
    await expect(page.locator('#result')).toHaveText('action:saved')
    await expect(opener).toBeFocused()
  })
}

test('Web SearchInput waits for Chromium IME text to be committed', async ({ page }) => {
  const start = new Date('2026-11-01T12:00:00Z')
  await page.clock.install({ time: start })
  await page.clock.pauseAt(new Date(start.getTime() + 1000))
  await page.goto('/#search-input')
  await page.evaluate(async () => {
    await customElements.whenDefined('um-search-input')
    document.body.innerHTML = `<um-search-input label="Search courses" debounce-ms="100"></um-search-input>
      <output id="value"></output><output id="search"></output>`
    const host = document.querySelector('um-search-input')!
    host.addEventListener('um-value-change', event => {
      document.querySelector('#value')!.textContent = (event as CustomEvent<{ value: string }>).detail.value
    })
    host.addEventListener('um-search', event => {
      document.querySelector('#search')!.textContent += (event as CustomEvent<{ value: string }>).detail.value
    })
  })

  const input = page.getByRole('searchbox', { name: 'Search courses' })
  await input.focus()
  const cdp = await page.context().newCDPSession(page)
  await cdp.send('Input.imeSetComposition', { text: 'にほ', selectionStart: 2, selectionEnd: 2 })
  await expect(page.locator('#value')).toHaveText('にほ')
  await page.clock.fastForward(100)
  await expect(page.locator('#search')).toBeEmpty()

  await cdp.send('Input.insertText', { text: '日本' })
  await expect(input).toHaveValue('日本')
  await page.clock.fastForward(100)
  await expect(page.locator('#search')).toHaveText('日本')
  await cdp.detach()
})
