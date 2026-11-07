import { createRoot } from '@remix-run/component'
import type { Handle, RemixNode } from '@remix-run/component'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { Accordion, AccordionItem } from '../accordion.js'
import type { AccordionProps } from '../accordion.js'
import { Tabs, TabList, Tab, TabPanel } from '../tabs.js'
import type { TabsProps } from '../tabs.js'

let root: ReturnType<typeof createRoot>
afterEach(() => { root?.dispose(); document.body.replaceChildren() })
function mount(node: RemixNode) {
  const container = document.createElement('div')
  document.body.append(container)
  root = createRoot(container)
  root.render(node)
  root.flush()
  return container
}
function key(node: HTMLElement, value: string) {
  const event = new KeyboardEvent('keydown', { key: value, bubbles: true, cancelable: true })
  node.dispatchEvent(event)
  root.flush()
  return event
}
function tabsView(props: TabsProps = {}, vertical = false) {
  return <Tabs {...props}>
    <TabList ariaLabel="Account" vertical={vertical}>
      <Tab id="locked" disabled>Locked</Tab>
      <Tab id="profile">Profile</Tab>
      <Tab id="billing">Billing</Tab>
      <Tab id="history">History</Tab>
    </TabList>
    <TabPanel id="locked">Locked account</TabPanel>
    <TabPanel id="profile"><input aria-label="Name" /></TabPanel>
    <TabPanel id="billing">Billing settings</TabPanel>
    <TabPanel id="history">Account history</TabPanel>
  </Tabs>
}
function tab(container: HTMLElement, id: string) {
  return container.querySelector<HTMLButtonElement>(`[role="tab"][data-key="${id}"]`)!
}
function panel(container: HTMLElement, id: string) {
  return container.querySelector<HTMLElement>(`[role="tabpanel"][data-key="${id}"]`)!
}
function accordionView(props: AccordionProps = {}) {
  return <Accordion {...props}>
    <AccordionItem itemKey="first" title="First" defaultOpen>First content</AccordionItem>
    <AccordionItem itemKey="locked" title="Locked" disabled>Locked content</AccordionItem>
    <AccordionItem itemKey="last" title="Last">Last content</AccordionItem>
  </Accordion>
}

describe('Tabs interaction', () => {
  it('selects the first enabled tab and connects its visible panel', () => {
    const container = mount(tabsView())
    expect(tab(container, 'locked').disabled).toBe(true)
    expect(tab(container, 'locked').tabIndex).toBe(-1)
    expect(tab(container, 'profile').getAttribute('aria-selected')).toBe('true')
    expect(tab(container, 'profile').tabIndex).toBe(0)
    expect(tab(container, 'billing').getAttribute('aria-selected')).toBe('false')
    expect(panel(container, 'profile').hidden).toBe(false)
    expect(panel(container, 'billing').hidden).toBe(true)
    expect(tab(container, 'profile').getAttribute('aria-controls')).toBe(panel(container, 'profile').id)
    expect(panel(container, 'profile').getAttribute('aria-labelledby')).toBe(tab(container, 'profile').id)
  })

  it('uses defaults once, retains panel edits, and calls the latest callback once per selection', () => {
    const first = vi.fn()
    const latest = vi.fn()
    const container = mount(tabsView({ defaultSelectedKey: 'billing', onSelectionChange: first }))
    tab(container, 'profile').click()
    root.flush()
    const input = container.querySelector('input')!
    input.value = 'Keep this edit'
    expect(first).toHaveBeenCalledExactlyOnceWith('profile')
    root.render(tabsView({ defaultSelectedKey: 'history', onSelectionChange: latest }))
    root.flush()
    expect(panel(container, 'profile').hidden).toBe(false)
    tab(container, 'billing').click()
    tab(container, 'billing').click()
    tab(container, 'locked').dispatchEvent(new MouseEvent('click', { bubbles: true }))
    root.flush()
    expect(first).toHaveBeenCalledOnce()
    expect(latest).toHaveBeenCalledExactlyOnceWith('billing')
    expect(container.querySelector('input')).toBe(input)
    expect(input.value).toBe('Keep this edit')
  })

  it('wraps arrow navigation, skips disabled tabs, and implements Home and End', () => {
    const changed = vi.fn()
    const container = mount(tabsView({ onSelectionChange: changed }))
    const profile = tab(container, 'profile')
    const history = tab(container, 'history')
    profile.focus()
    expect(key(profile, 'ArrowLeft').defaultPrevented).toBe(true)
    expect(document.activeElement).toBe(history)
    expect(panel(container, 'history').hidden).toBe(false)
    key(history, 'ArrowRight')
    expect(document.activeElement).toBe(profile)
    key(profile, 'End')
    expect(document.activeElement).toBe(history)
    key(history, 'Home')
    expect(document.activeElement).toBe(profile)
    expect(changed.mock.calls.map(([value]) => value)).toEqual(['history', 'profile', 'history', 'profile'])
  })

  it('uses the vertical axis and leaves unrelated navigation keys to the page', () => {
    const container = mount(tabsView({}, true))
    const profile = tab(container, 'profile')
    profile.focus()
    expect(container.querySelector('[role="tablist"]')!.getAttribute('aria-orientation')).toBe('vertical')
    expect(key(profile, 'ArrowRight').defaultPrevented).toBe(false)
    expect(document.activeElement).toBe(profile)
    key(profile, 'ArrowDown')
    expect(document.activeElement).toBe(tab(container, 'billing'))
    key(tab(container, 'billing'), 'ArrowUp')
    expect(document.activeElement).toBe(profile)
  })

  it('waits for controlled selection and applies owner updates without replacing focused tabs', () => {
    const changed = vi.fn()
    const container = mount(tabsView({ selectedKey: 'profile', onSelectionChange: changed }))
    const billing = tab(container, 'billing')
    billing.focus()
    billing.click()
    root.flush()
    expect(changed).toHaveBeenCalledExactlyOnceWith('billing')
    expect(panel(container, 'profile').hidden).toBe(false)
    expect(panel(container, 'billing').hidden).toBe(true)
    root.render(tabsView({ selectedKey: 'billing', onSelectionChange: changed, variant: 'underlined', color: 'primary' }))
    root.flush()
    expect(tab(container, 'billing')).toBe(billing)
    expect(document.activeElement).toBe(billing)
    expect(panel(container, 'billing').hidden).toBe(false)
    expect(container.querySelector<HTMLElement>('.tabs')!.dataset.variant).toBe('underlined')
    expect(container.querySelector<HTMLElement>('.tabs')!.dataset.color).toBe('primary')
    expect(changed).toHaveBeenCalledOnce()
  })

  it('accepts controlled selection through handle.update', () => {
    const changed = vi.fn()
    function Owner(handle: Handle) {
      let selectedKey = 'profile'
      return () => tabsView({ selectedKey, onSelectionChange: next => { changed(next); selectedKey = next; handle.update() } })
    }
    const container = mount(<Owner />)
    tab(container, 'history').click()
    root.flush()
    expect(changed).toHaveBeenCalledExactlyOnceWith('history')
    expect(panel(container, 'history').hidden).toBe(false)
  })

  it('falls back to an enabled tab when the uncontrolled selection is removed', () => {
    const changed = vi.fn()
    const container = mount(tabsView({ defaultSelectedKey: 'billing', onSelectionChange: changed }))
    root.render(<Tabs onSelectionChange={changed}>
      <TabList><Tab id="profile">Profile</Tab><Tab id="history">History</Tab></TabList>
      <TabPanel id="profile">Profile settings</TabPanel><TabPanel id="history">History settings</TabPanel>
    </Tabs>)
    root.flush()
    expect(tab(container, 'profile').getAttribute('aria-selected')).toBe('true')
    expect(panel(container, 'profile').hidden).toBe(false)
    expect(changed).not.toHaveBeenCalled()
  })

  it('positions the shared animated cursor at the selected tab and hides it for underlined variants', () => {
    const container = mount(tabsView())
    const billing = tab(container, 'billing')
    // jsdom has no layout: supplied geometry verifies cursor synchronization only.
    Object.defineProperties(billing, {
      offsetLeft: { value: 120 }, offsetTop: { value: 4 },
      offsetWidth: { value: 88 }, offsetHeight: { value: 32 },
    })
    billing.click()
    root.flush()
    const cursor = container.querySelector<HTMLElement>('.tab-cursor')!
    expect(cursor.hidden).toBe(false)
    expect(cursor.dataset.animated).toBe('true')
    expect([cursor.style.left, cursor.style.top, cursor.style.width, cursor.style.height]).toEqual(['120px', '4px', '88px', '32px'])
    root.render(tabsView({ variant: 'light' }))
    root.flush()
    expect(cursor.hidden).toBe(false)
    root.render(tabsView({ variant: 'underlined' }))
    root.flush()
    expect(cursor.hidden).toBe(true)
  })

  it('isolates nested tab groups and prevents tab buttons from submitting a form', () => {
    const outerChanged = vi.fn()
    const innerChanged = vi.fn()
    const submitted = vi.fn()
    const container = mount(<form><Tabs onSelectionChange={outerChanged}>
      <TabList><Tab id="outer">Outer</Tab><Tab id="other">Other</Tab></TabList>
      <TabPanel id="outer"><Tabs onSelectionChange={innerChanged}>
        <TabList><Tab id="one">One</Tab><Tab id="two">Two</Tab></TabList>
        <TabPanel id="one">One content</TabPanel><TabPanel id="two">Two content</TabPanel>
      </Tabs></TabPanel><TabPanel id="other">Other content</TabPanel>
    </Tabs></form>)
    container.querySelector('form')!.addEventListener('submit', submitted)
    tab(container, 'two').click()
    root.flush()
    expect(innerChanged).toHaveBeenCalledExactlyOnceWith('two')
    expect(outerChanged).not.toHaveBeenCalled()
    expect(submitted).not.toHaveBeenCalled()
    expect(panel(container, 'outer').hidden).toBe(false)
    expect(panel(container, 'two').hidden).toBe(false)
  })

  it('removes selection listeners when disposed', () => {
    const changed = vi.fn()
    const container = mount(tabsView({ onSelectionChange: changed }))
    const history = tab(container, 'history')
    root.dispose()
    history.click()
    history.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true }))
    expect(changed).not.toHaveBeenCalled()
  })
})

describe('Accordion disclosure', () => {
  it('keeps multiple items open and uses defaults only on the initial render', () => {
    const container = mount(accordionView({ selectionMode: 'multiple' }))
    const items = [...container.querySelectorAll('details')]
    const triggers = [...container.querySelectorAll('summary')]
    triggers[2]!.click()
    root.flush()
    expect(items.map(item => item.open)).toEqual([true, false, true])
    triggers[0]!.click()
    root.flush()
    root.render(accordionView({ selectionMode: 'multiple', compact: true, disableAnimation: true }))
    root.flush()
    expect(items.map(item => item.open)).toEqual([false, false, true])
    expect(items[2]!.dataset.compact).toBe('true')
    expect(items[2]!.hasAttribute('data-disable-animation')).toBe(true)
    expect(triggers[2]!.getAttribute('aria-expanded')).toBe('true')
    expect(container.querySelector(`#${triggers[2]!.getAttribute('aria-controls')}`)?.textContent).toBe('Last content')
  })

  it('closes the previous item in single mode and reports each changed item once', () => {
    const first = vi.fn()
    const second = vi.fn()
    const container = mount(<Accordion selectionMode="single">
      <AccordionItem title="First" defaultOpen onOpenChange={first}>First content</AccordionItem>
      <AccordionItem title="Second" onOpenChange={second}>Second content</AccordionItem>
    </Accordion>)
    const items = [...container.querySelectorAll('details')]
    container.querySelectorAll('summary')[1]!.click()
    root.flush()
    expect(items.map(item => item.open)).toEqual([false, true])
    expect(first).toHaveBeenCalledExactlyOnceWith(false)
    expect(second).toHaveBeenCalledExactlyOnceWith(true)
    root.render(<Accordion selectionMode="multiple">
      <AccordionItem title="First" defaultOpen onOpenChange={first}>First content</AccordionItem>
      <AccordionItem title="Second" onOpenChange={second}>Second content</AccordionItem>
    </Accordion>)
    root.flush()
    container.querySelector('summary')!.click()
    root.flush()
    expect(items.map(item => item.open)).toEqual([true, true])
  })

  it('blocks disabled click and keyboard activation while supporting Enter and Space on enabled items', () => {
    const container = mount(accordionView())
    const items = [...container.querySelectorAll('details')]
    const triggers = [...container.querySelectorAll('summary')]
    expect(triggers[1]!.getAttribute('aria-disabled')).toBe('true')
    expect(triggers[1]!.tabIndex).toBe(-1)
    triggers[1]!.click()
    key(triggers[1]!, 'Enter')
    key(triggers[1]!, ' ')
    expect(items[1]!.open).toBe(false)
    key(triggers[2]!, 'Enter')
    expect(items[2]!.open).toBe(true)
    key(triggers[2]!, ' ')
    expect(items[2]!.open).toBe(false)
  })

  it('moves focus with arrows and Home/End without changing disclosure', () => {
    const container = mount(accordionView({ selectionMode: 'single' }))
    const triggers = [...container.querySelectorAll('summary')]
    triggers[0]!.focus()
    key(triggers[0]!, 'ArrowDown')
    expect(document.activeElement).toBe(triggers[2])
    key(triggers[2]!, 'ArrowDown')
    expect(document.activeElement).toBe(triggers[0])
    key(triggers[0]!, 'End')
    expect(document.activeElement).toBe(triggers[2])
    key(triggers[2]!, 'Home')
    expect(document.activeElement).toBe(triggers[0])
    key(triggers[0]!, 'ArrowUp')
    expect(document.activeElement).toBe(triggers[2])
    expect([...container.querySelectorAll('details')].map(item => item.open)).toEqual([true, false, false])
  })

  it('waits for controlled open updates and uses the current callback', () => {
    const first = vi.fn()
    const latest = vi.fn()
    const container = mount(<AccordionItem title="Details" open={false} onOpenChange={first}>Content</AccordionItem>)
    const item = container.querySelector('details')!
    const trigger = container.querySelector('summary')!
    trigger.click()
    root.flush()
    expect(first).toHaveBeenCalledExactlyOnceWith(true)
    expect(item.open).toBe(false)
    root.render(<AccordionItem title="Details" open onOpenChange={latest}>Content</AccordionItem>)
    root.flush()
    expect(container.querySelector('details')).toBe(item)
    expect(item.open).toBe(true)
    expect(trigger.getAttribute('aria-expanded')).toBe('true')
    trigger.click()
    root.flush()
    expect(latest).toHaveBeenCalledExactlyOnceWith(false)
    expect(item.open).toBe(true)
  })

  it('closes siblings after the owner accepts a controlled disclosure', () => {
    const requested = vi.fn()
    function view(open: boolean) {
      return <Accordion selectionMode="single">
        <AccordionItem title="First" defaultOpen>First content</AccordionItem>
        <AccordionItem title="Second" open={open} onOpenChange={requested}>Second content</AccordionItem>
      </Accordion>
    }
    const container = mount(view(false))
    const items = [...container.querySelectorAll('details')]
    container.querySelectorAll('summary')[1]!.click()
    root.flush()
    expect(requested).toHaveBeenCalledExactlyOnceWith(true)
    expect(items.map(item => item.open)).toEqual([true, false])
    root.render(view(true))
    root.flush()
    expect(items.map(item => item.open)).toEqual([false, true])
  })

  it('synchronizes native toggle changes and restores rejected controlled changes', () => {
    const changed = vi.fn()
    const container = mount(<AccordionItem title="Native" onOpenChange={changed}>Content</AccordionItem>)
    const item = container.querySelector('details')!
    item.open = true
    item.dispatchEvent(new Event('toggle'))
    root.flush()
    expect(changed).toHaveBeenCalledExactlyOnceWith(true)
    expect(container.querySelector('summary')!.getAttribute('aria-expanded')).toBe('true')
    root.render(<AccordionItem title="Native" open={false} onOpenChange={changed}>Content</AccordionItem>)
    root.flush()
    changed.mockClear()
    item.open = true
    item.dispatchEvent(new Event('toggle'))
    root.flush()
    expect(changed).toHaveBeenCalledExactlyOnceWith(true)
    expect(item.open).toBe(false)
  })

  it('normalizes multiple defaults in single mode without notifying user changes', () => {
    const changed = vi.fn()
    const container = mount(<Accordion selectionMode="single">
      <AccordionItem title="First" defaultOpen onOpenChange={changed}>First</AccordionItem>
      <AccordionItem title="Second" defaultOpen onOpenChange={changed}>Second</AccordionItem>
    </Accordion>)
    expect([...container.querySelectorAll('details')].map(item => item.open)).toEqual([true, false])
    expect(changed).not.toHaveBeenCalled()
  })

  it('keeps nested single-selection groups independent', () => {
    const container = mount(<Accordion selectionMode="single">
      <AccordionItem title="Outer" defaultOpen>
        <Accordion selectionMode="single">
          <AccordionItem title="Inner first" defaultOpen>First</AccordionItem>
          <AccordionItem title="Inner second">Second</AccordionItem>
        </Accordion>
      </AccordionItem>
      <AccordionItem title="Outer second">Other</AccordionItem>
    </Accordion>)
    container.querySelectorAll('summary')[2]!.click()
    root.flush()
    expect([...container.querySelectorAll('details')].map(item => item.open)).toEqual([true, false, true, false])
  })
})
