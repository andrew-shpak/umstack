import { StrictMode, act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { Tab, TabList, TabPanel, Tabs } from '../src/tabs.js'

let cleanup = () => {}
beforeEach(() => vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true))
afterEach(() => { cleanup(); vi.restoreAllMocks(); vi.unstubAllGlobals(); document.body.replaceChildren() })

interface FixtureOptions {
  firstId?: string
  firstDisabled?: boolean
  defaultSelectedKey?: string
  selectedKey?: string
  onSelectionChange?: (key: string) => void
}

function mount(initial: FixtureOptions = { defaultSelectedKey: 'first' }) {
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  const submit = vi.fn()
  let options = initial
  const draw = () => act(() => root.render(<StrictMode>
    <form onSubmit={event => { event.preventDefault(); submit() }}>
      <Tabs defaultSelectedKey={options.defaultSelectedKey} selectedKey={options.selectedKey} onSelectionChange={options.onSelectionChange}>
        <TabList ariaLabel="Examples">
          <Tab id={options.firstId ?? 'first'} disabled={options.firstDisabled}>First</Tab>
          <Tab id="blocked" disabled>Blocked</Tab>
          <Tab id="last">Last</Tab>
        </TabList>
        <TabPanel id={options.firstId ?? 'first'}>First panel</TabPanel>
        <TabPanel id="last">Last panel</TabPanel>
      </Tabs>
    </form>
  </StrictMode>))
  draw()
  cleanup = () => act(() => root.unmount())
  return { container, submit, update: (next: FixtureOptions) => { options = { ...options, ...next }; draw() } }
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

it('keeps tab registrations stable through selection updates and cleans up changed IDs and unmounts', async () => {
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

  await act(async () => update({ firstId: 'renamed', selectedKey: 'renamed' }))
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
  act(() => last.click())
  expect(submit).not.toHaveBeenCalled()
})

it('replaces an unavailable uncontrolled selection without treating it as user input', async () => {
  const change = vi.fn()
  const { container, update } = mount({ defaultSelectedKey: 'first', onSelectionChange: change })
  await act(async () => update({ firstDisabled: true }))
  expect(container.querySelector('[role="tab"][data-key="last"]')?.getAttribute('aria-selected')).toBe('true')
  await act(async () => update({ firstDisabled: false }))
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

it('moves the selected-tab cursor to the selected tab and hides it without a selection', () => {
  vi.spyOn(HTMLElement.prototype, 'offsetLeft', 'get').mockImplementation(function (this: HTMLElement) {
    return this.dataset.key === 'last' ? 120 : 4
  })
  vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockImplementation(function (this: HTMLElement) {
    return this.dataset.key === 'last' ? 60 : 80
  })
  const { container, update } = mount({ selectedKey: 'first' })
  const cursor = container.querySelector<HTMLElement>('.tab-cursor')!
  expect([cursor.style.left, cursor.style.width, cursor.dataset.animated]).toEqual(['4px', '80px', 'true'])
  update({ selectedKey: 'last' })
  expect([cursor.style.left, cursor.style.width, cursor.dataset.animated]).toEqual(['120px', '60px', 'true'])
  update({ selectedKey: 'blocked' })
  expect(cursor.dataset.animated).toBeUndefined()
})
