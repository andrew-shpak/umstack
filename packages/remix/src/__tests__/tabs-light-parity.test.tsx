import { createRoot } from '@remix-run/component'
import { expect, it } from 'vitest'
import { Tabs, TabList, Tab } from '../tabs.js'

it('keeps the UMSystem light-variant cursor on the selected tab', () => {
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  try {
    root.render(<Tabs variant="light" color="primary"><TabList><Tab id="one">One</Tab><Tab id="two">Two</Tab></TabList></Tabs>)
    root.flush()
    expect(container.querySelector<HTMLElement>('.tab-cursor')!.hidden).toBe(false)
    container.querySelector<HTMLButtonElement>('[data-key="two"]')!.click()
    root.flush()
    expect(container.querySelector('[aria-selected="true"]')?.textContent).toBe('Two')
    expect(container.querySelector<HTMLElement>('.tab-cursor')!.hidden).toBe(false)
  } finally {
    root.dispose()
    container.remove()
  }
})
