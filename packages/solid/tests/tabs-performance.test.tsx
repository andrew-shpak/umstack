import { createSignal, flush } from 'solid-js'
import { render } from '@solidjs/web'
import { afterEach, expect, it, vi } from 'vitest'
import { Tab, TabList, TabPanel, Tabs } from '../src/tabs.js'

let cleanup = () => {}
afterEach(() => { cleanup(); vi.restoreAllMocks(); document.body.replaceChildren() })

interface FixtureOptions {
  firstDisabled?: boolean
  defaultSelectedKey?: string
  selectedKey?: string
  onSelectionChange?: (key: string) => void
}

function mount(initial: FixtureOptions = { defaultSelectedKey: 'first' }) {
  const container = document.createElement('div')
  document.body.append(container)
  const submit = vi.fn()
  const [options, setOptions] = createSignal(initial)
  cleanup = render(() => <form onSubmit={event => { event.preventDefault(); submit() }}>
    <Tabs defaultSelectedKey={options().defaultSelectedKey} selectedKey={options().selectedKey} onSelectionChange={options().onSelectionChange}>
      <TabList ariaLabel="Examples">
        <Tab id="first" disabled={options().firstDisabled}>First</Tab>
        <Tab id="blocked" disabled>Blocked</Tab>
        <Tab id="last">Last</Tab>
      </TabList>
      <TabPanel id="first">First panel</TabPanel>
      <TabPanel id="last">Last panel</TabPanel>
    </Tabs>
  </form>, container)
  return { container, submit, update(next: FixtureOptions) {
    setOptions(previous => ({ ...previous, ...next }))
    flush()
  } }
}

function keydown(target: HTMLElement, key: string) {
  const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true })
  target.dispatchEvent(event)
  return event
}

it('skips unrelated key scans and preserves enabled-tab navigation and wraparound', () => {
  const change = vi.fn()
  const { container } = mount({ onSelectionChange: change })
  const list = container.querySelector<HTMLElement>('[role="tablist"]')!
  const first = container.querySelector<HTMLButtonElement>('[data-key="first"]')!
  const last = container.querySelector<HTMLButtonElement>('[data-key="last"]')!
  const scan = vi.spyOn(list, 'querySelectorAll')
  for (const key of ['Tab', 'Enter', 'Escape', 'a', 'ArrowDown']) {
    expect(keydown(first, key).defaultPrevented).toBe(false)
  }
  expect(scan).not.toHaveBeenCalled()
  expect(change).not.toHaveBeenCalled()
  expect(keydown(first, 'ArrowRight').defaultPrevented).toBe(true)
  flush()
  expect(document.activeElement).toBe(last)
  expect(last.getAttribute('aria-selected')).toBe('true')
  expect(change).toHaveBeenLastCalledWith('last')
  keydown(last, 'ArrowRight')
  expect(document.activeElement).toBe(first)
  keydown(first, 'End')
  expect(document.activeElement).toBe(last)
  keydown(last, 'Home')
  expect(document.activeElement).toBe(first)
  expect(scan).toHaveBeenCalledTimes(4)
})

it('retains controlled selection and uses updated callbacks without activating disabled tabs', () => {
  const firstChange = vi.fn(), currentChange = vi.fn()
  const { container, update } = mount({ selectedKey: 'first', onSelectionChange: firstChange })
  const first = container.querySelector<HTMLButtonElement>('[data-key="first"]')!
  const last = container.querySelector<HTMLButtonElement>('[data-key="last"]')!
  keydown(first, 'End')
  expect(first.getAttribute('aria-selected')).toBe('true')
  expect(firstChange).toHaveBeenCalledExactlyOnceWith('last')
  update({ selectedKey: 'last', onSelectionChange: currentChange })
  keydown(last, 'Home')
  expect(last.getAttribute('aria-selected')).toBe('true')
  expect(currentChange).toHaveBeenCalledExactlyOnceWith('first')
  container.querySelector<HTMLButtonElement>('[data-key="blocked"]')!.click()
  expect(currentChange).toHaveBeenCalledOnce()
})

it('selects the first enabled tab by default and keeps activation inside the form', () => {
  const change = vi.fn()
  const { container, submit } = mount({ firstDisabled: true, onSelectionChange: change })
  const first = container.querySelector<HTMLButtonElement>('[role="tab"][data-key="first"]')!
  const last = container.querySelector<HTMLButtonElement>('[role="tab"][data-key="last"]')!
  const firstPanel = container.querySelector<HTMLDivElement>('[role="tabpanel"][data-key="first"]')!
  const lastPanel = container.querySelector<HTMLDivElement>('[role="tabpanel"][data-key="last"]')!

  expect(first.getAttribute('aria-selected')).toBe('false')
  expect(first.tabIndex).toBe(-1)
  expect(firstPanel.hidden).toBe(true)
  expect(last.getAttribute('aria-selected')).toBe('true')
  expect(last.getAttribute('aria-controls')).toBe(lastPanel.id)
  expect(lastPanel.getAttribute('aria-labelledby')).toBe(last.id)
  expect(last.tabIndex).toBe(0)
  expect(lastPanel.hidden).toBe(false)
  expect(change).not.toHaveBeenCalled()
  last.click()
  expect(submit).not.toHaveBeenCalled()
})

it('replaces an unavailable uncontrolled selection without treating it as user input', async () => {
  const change = vi.fn()
  const { container, update } = mount({ defaultSelectedKey: 'first', onSelectionChange: change })
  update({ firstDisabled: true })
  await Promise.resolve()
  flush()
  expect(container.querySelector('[role="tab"][data-key="last"]')?.getAttribute('aria-selected')).toBe('true')
  update({ firstDisabled: false })
  await Promise.resolve()
  flush()
  expect(container.querySelector('[role="tab"][data-key="last"]')?.getAttribute('aria-selected')).toBe('true')
  expect(change).not.toHaveBeenCalled()
})

it('keeps a keyboard tab stop while the owner selects an unavailable tab', () => {
  const change = vi.fn()
  const { container } = mount({ selectedKey: 'blocked', onSelectionChange: change })
  const first = container.querySelector<HTMLButtonElement>('[role="tab"][data-key="first"]')!
  expect(first.tabIndex).toBe(0)
  expect(container.querySelector('[role="tab"][aria-selected="true"]')).toBeNull()
  expect(container.querySelector('[role="tabpanel"]:not([hidden])')).toBeNull()
  expect(change).not.toHaveBeenCalled()
})
