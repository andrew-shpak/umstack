import { createRoot } from '@remix-run/component'
import type { RemixNode } from '@remix-run/component'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { Tabs, TabList, Tab, TabPanel, type TabsProps } from '../tabs.js'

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
function view(props: TabsProps = {}, options: { vertical?: boolean; omitTwo?: boolean; disableTwo?: boolean } = {}) {
  return <Tabs {...props}>
    <TabList ariaLabel="Account" vertical={options.vertical}>
      <Tab id="one">One</Tab><Tab id="locked" disabled>Locked</Tab>
      {!options.omitTwo && <Tab id="two" disabled={options.disableTwo}>Two</Tab>}<Tab id="three">Three</Tab>
    </TabList>
    <TabPanel id="one"><input value="Keep me" /></TabPanel>
    <TabPanel id="two">Two panel</TabPanel><TabPanel id="three">Three panel</TabPanel>
  </Tabs>
}
const tab = (container: Element, id: string) => container.querySelector<HTMLButtonElement>(`.tab[data-key="${id}"]`)!
const panel = (container: Element, id: string) => container.querySelector<HTMLElement>(`.tab-panel[data-key="${id}"]`)!
function key(target: HTMLElement, value: string) {
  const event = new KeyboardEvent('keydown', { key: value, bubbles: true, cancelable: true })
  target.dispatchEvent(event)
  root.flush()
  return event
}

describe('Tabs keyboard parity', () => {
  it('scopes accessible associations to the group when keys repeat', () => {
    const container = mount(<div>{view()}{view()}</div>)
    const groups = container.querySelectorAll<HTMLElement>('.tabs')
    const firstTab = tab(groups[0]!, 'one')
    const secondTab = tab(groups[1]!, 'one')
    expect(firstTab.id).not.toBe(secondTab.id)
    for (const group of groups) {
      const button = tab(group, 'one')
      const content = panel(group, 'one')
      expect(document.getElementById(button.getAttribute('aria-controls')!)).toBe(content)
      expect(content.getAttribute('aria-labelledby')).toBe(button.id)
    }
    const id = secondTab.id
    root.render(<div>{view({ color: 'primary' })}{view({ color: 'danger' })}</div>)
    root.flush()
    expect(tab(groups[1]!, 'one').id).toBe(id)
  })

  it('keeps manual focus separate from selection, skips disabled tabs and activates native buttons', () => {
    const changed = vi.fn()
    const container = mount(view({ keyboardActivation: 'manual', onSelectionChange: changed }))
    const input = container.querySelector('input')!
    tab(container, 'one').focus()
    key(tab(container, 'one'), 'ArrowRight')
    expect(document.activeElement).toBe(tab(container, 'two'))
    expect(tab(container, 'two').tabIndex).toBe(0)
    expect(tab(container, 'one').tabIndex).toBe(-1)
    expect(panel(container, 'one').hidden).toBe(false)
    expect(changed).not.toHaveBeenCalled()
    expect(tab(container, 'two').type).toBe('button')
    tab(container, 'two').click()
    root.flush()
    expect(panel(container, 'two').hidden).toBe(false)
    expect(changed).toHaveBeenCalledExactlyOnceWith('two')
    expect(container.querySelector('input')).toBe(input)
    expect(input.value).toBe('Keep me')
  })

  it('reverses horizontal arrows in RTL while retaining vertical Up/Down navigation', () => {
    const container = mount(view())
    container.querySelector<HTMLElement>('[role="tablist"]')!.style.direction = 'rtl'
    tab(container, 'one').focus()
    key(tab(container, 'one'), 'ArrowLeft')
    expect(document.activeElement).toBe(tab(container, 'two'))
    key(tab(container, 'two'), 'ArrowRight')
    expect(document.activeElement).toBe(tab(container, 'one'))
    root.render(view({}, { vertical: true }))
    root.flush()
    expect(key(tab(container, 'one'), 'ArrowLeft').defaultPrevented).toBe(false)
    key(tab(container, 'one'), 'ArrowDown')
    expect(document.activeElement).toBe(tab(container, 'two'))
  })

  it('preserves manual focus across rendering and recovers disabled and removed focused tabs', () => {
    const props: TabsProps = { keyboardActivation: 'manual' }
    const container = mount(view(props))
    tab(container, 'one').focus()
    key(tab(container, 'one'), 'ArrowRight')
    root.render(view({ ...props, color: 'primary' }))
    root.flush()
    expect(tab(container, 'two').tabIndex).toBe(0)
    root.render(view(props, { disableTwo: true }))
    root.flush()
    expect(document.activeElement).toBe(tab(container, 'one'))
    root.render(view(props))
    root.flush()
    tab(container, 'two').focus()
    root.render(view(props, { omitTwo: true }))
    root.flush()
    expect(document.activeElement).toBe(tab(container, 'one'))
  })

  it('leaves a rejected controlled request pending and retains owner selection when becoming uncontrolled', () => {
    const changed = vi.fn()
    const container = mount(view({ selectedKey: 'one', keyboardActivation: 'manual', onSelectionChange: changed }))
    tab(container, 'one').focus()
    key(tab(container, 'one'), 'End')
    tab(container, 'three').click()
    root.flush()
    expect(panel(container, 'one').hidden).toBe(false)
    expect(changed).toHaveBeenCalledExactlyOnceWith('three')
    root.render(view({ selectedKey: 'two', keyboardActivation: 'manual' }))
    root.flush()
    root.render(view({ keyboardActivation: 'manual' }))
    root.flush()
    expect(panel(container, 'two').hidden).toBe(false)
  })

  it('synchronizes accepted selection before notifying and honors cancelled navigation', () => {
    let visibleInCallback = false
    const container = mount(view({ onSelectionChange: () => { visibleInCallback = !panel(container, 'two').hidden } }))
    const one = tab(container, 'one')
    one.focus()
    one.addEventListener('keydown', event => event.preventDefault(), { once: true })
    key(one, 'ArrowRight')
    expect(document.activeElement).toBe(one)
    tab(container, 'two').click()
    root.flush()
    expect(visibleInCallback).toBe(true)
  })

  it('isolates nested manual groups from the outer automatic group', () => {
    const outer = vi.fn()
    const inner = vi.fn()
    const container = mount(<Tabs onSelectionChange={outer}>
      <TabList><Tab id="outer">Outer</Tab><Tab id="other">Other</Tab></TabList>
      <TabPanel id="outer">{view({ keyboardActivation: 'manual', onSelectionChange: inner })}</TabPanel>
      <TabPanel id="other">Other panel</TabPanel>
    </Tabs>)
    tab(container, 'one').focus()
    key(tab(container, 'one'), 'End')
    expect(document.activeElement).toBe(tab(container, 'three'))
    expect(panel(container, 'one').hidden).toBe(false)
    expect(inner).not.toHaveBeenCalled()
    expect(outer).not.toHaveBeenCalled()
    tab(container, 'three').click()
    root.flush()
    expect(inner).toHaveBeenCalledExactlyOnceWith('three')
    expect(outer).not.toHaveBeenCalled()
  })
})
