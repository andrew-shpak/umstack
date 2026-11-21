import { createSignal, flush } from 'solid-js'
import { render } from '@solidjs/web'
import { afterEach, expect, it, vi } from 'vitest'
import { Tab, TabList, TabPanel, Tabs } from '../src/tabs.js'

let cleanup = () => {}
afterEach(() => { cleanup(); vi.restoreAllMocks(); document.body.replaceChildren() })

function mount(initial: { selectedKey?: string; onSelectionChange?: (key: string) => void } = {}) {
  const container = document.createElement('div')
  document.body.append(container)
  const [options, setOptions] = createSignal(initial)
  cleanup = render(() => <Tabs defaultSelectedKey="first" {...options()}>
    <TabList ariaLabel="Examples">
      <Tab id="first">First</Tab>
      <Tab id="blocked" disabled>Blocked</Tab>
      <Tab id="last">Last</Tab>
    </TabList>
    <TabPanel id="first">First panel</TabPanel>
    <TabPanel id="last">Last panel</TabPanel>
  </Tabs>, container)
  return { container, update(next: typeof initial) {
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
