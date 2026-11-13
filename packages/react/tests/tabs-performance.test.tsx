import { StrictMode, act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { Tab, TabList, TabPanel, Tabs } from '../src/tabs.js'

let cleanup = () => {}
beforeEach(() => vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true))
afterEach(() => { cleanup(); vi.restoreAllMocks(); vi.unstubAllGlobals(); document.body.replaceChildren() })

function mount(initial: { firstId?: string; selectedKey?: string; onSelectionChange?: (key: string) => void } = {}) {
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  let options = initial
  const draw = () => act(() => root.render(<StrictMode>
    <Tabs defaultSelectedKey="first" selectedKey={options.selectedKey} onSelectionChange={options.onSelectionChange}>
      <TabList ariaLabel="Examples">
        <Tab id={options.firstId ?? 'first'}>First</Tab>
        <Tab id="blocked" disabled>Blocked</Tab>
        <Tab id="last">Last</Tab>
      </TabList>
      <TabPanel id={options.firstId ?? 'first'}>First panel</TabPanel>
      <TabPanel id="last">Last panel</TabPanel>
    </Tabs>
  </StrictMode>))
  draw()
  cleanup = () => act(() => root.unmount())
  return { container, update: (next: typeof initial) => { options = { ...options, ...next }; draw() } }
}

function keydown(target: HTMLElement, key: string) {
  const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true })
  act(() => { target.dispatchEvent(event) })
  return event
}

it('skips collection scans for unrelated keys and navigates enabled tabs with wraparound', () => {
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

it('keeps tab registrations stable through selection updates and cleans up changed IDs and unmounts', () => {
  const registrations = vi.spyOn(Map.prototype, 'set')
  const removals = vi.spyOn(Map.prototype, 'delete')
  const { container, update } = mount({ selectedKey: 'first' })
  const tabRegistrations = () => registrations.mock.calls.filter(([, value]) => value instanceof HTMLButtonElement && value.classList.contains('tab'))
  expect(tabRegistrations().length).toBeGreaterThanOrEqual(3)
  registrations.mockClear()
  removals.mockClear()

  update({ selectedKey: 'last' })
  update({ selectedKey: 'first' })
  expect(tabRegistrations()).toHaveLength(0)
  expect(removals.mock.calls.filter(([key]) => ['first', 'blocked', 'last'].includes(key as string))).toHaveLength(0)

  update({ firstId: 'renamed', selectedKey: 'renamed' })
  expect(tabRegistrations().map(([key]) => key)).toEqual(['renamed'])
  expect(removals).toHaveBeenCalledWith('first')
  expect(container.querySelector('[data-key="renamed"]')?.getAttribute('aria-selected')).toBe('true')
  removals.mockClear()
  cleanup(); cleanup = () => {}
  expect(removals.mock.calls.map(([key]) => key).filter(key => ['renamed', 'blocked', 'last'].includes(key as string))).toEqual(['renamed', 'blocked', 'last'])
})

it('preserves controlled selection requests and current callbacks', () => {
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
  act(() => container.querySelector<HTMLButtonElement>('[data-key="blocked"]')!.click())
  expect(currentChange).toHaveBeenCalledOnce()
})
