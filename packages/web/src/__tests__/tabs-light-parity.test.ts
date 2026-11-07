import { afterEach, beforeAll, expect, it } from 'vitest'
import { UmTabs, UmTabList, UmTab } from '../elements/um-tabs.js'

beforeAll(() => {
  customElements.define('um-tabs', UmTabs)
  customElements.define('um-tab-list', UmTabList)
  customElements.define('um-tab', UmTab)
})
afterEach(() => document.body.replaceChildren())

it('keeps the selected cursor visible when switching to the UMSystem light variant', async () => {
  document.body.innerHTML = '<um-tabs color="primary"><um-tab-list><um-tab tab-id="one">One</um-tab><um-tab tab-id="two">Two</um-tab></um-tab-list></um-tabs>'
  await Promise.resolve()
  const tabs = document.querySelector('um-tabs')!
  tabs.setAttribute('variant', 'light')
  const cursor = tabs.querySelector<HTMLElement>('.tab-cursor')!
  expect(cursor.hidden).toBe(false)
  tabs.querySelector<HTMLButtonElement>('[data-key="two"]')!.click()
  expect(tabs.querySelector('[aria-selected="true"]')?.textContent).toBe('Two')
  expect(cursor.hidden).toBe(false)
})
