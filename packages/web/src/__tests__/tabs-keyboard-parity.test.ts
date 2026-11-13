import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest'
import { UmTabs, UmTabList, UmTab, UmTabPanel } from '../elements/um-tabs.js'

beforeAll(() => {
  for (const [name, element] of [
    ['um-tabs', UmTabs], ['um-tab-list', UmTabList], ['um-tab', UmTab], ['um-tab-panel', UmTabPanel],
  ] as const) if (!customElements.get(name)) customElements.define(name, element)
})
afterEach(() => document.body.replaceChildren())
const settle = async () => { await Promise.resolve(); await Promise.resolve(); await Promise.resolve() }
async function mount(attributes = '') {
  document.body.innerHTML = `<um-tabs ${attributes}>
    <um-tab-list aria-label="Account">
      <um-tab tab-id="one">One</um-tab><um-tab tab-id="locked" disabled>Locked</um-tab>
      <um-tab tab-id="two">Two</um-tab><um-tab tab-id="three">Three</um-tab>
    </um-tab-list>
    <um-tab-panel tab-id="one"><input value="Keep me"></um-tab-panel>
    <um-tab-panel tab-id="two">Two panel</um-tab-panel><um-tab-panel tab-id="three">Three panel</um-tab-panel>
  </um-tabs>`
  await settle()
  return document.querySelector<UmTabs>('um-tabs')!
}
const tab = (root: Element, key: string) => root.querySelector<HTMLButtonElement>(`.tab[data-key="${key}"]`)!
const panel = (root: Element, key: string) => root.querySelector<HTMLElement>(`.tab-panel[data-key="${key}"]`)!
function key(target: HTMLElement, value: string) {
  const event = new KeyboardEvent('keydown', { key: value, bubbles: true, cancelable: true })
  target.dispatchEvent(event)
  return event
}

describe('Tabs keyboard parity', () => {
  it('scopes tab and panel associations when multiple groups reuse keys', async () => {
    const first = await mount()
    const second = first.cloneNode(true) as UmTabs
    // Clone only authored markup, rather than the first custom element's rendered wrappers.
    second.replaceChildren()
    second.innerHTML = '<um-tab-list><um-tab tab-id="one">One</um-tab></um-tab-list><um-tab-panel tab-id="one">Second</um-tab-panel>'
    document.body.append(second)
    await settle()
    const firstTab = tab(first, 'one')
    const secondTab = tab(second, 'one')
    expect(firstTab.id).not.toBe(secondTab.id)
    expect(document.getElementById(firstTab.getAttribute('aria-controls')!)).toBe(panel(first, 'one'))
    expect(document.getElementById(secondTab.getAttribute('aria-controls')!)).toBe(panel(second, 'one'))
    expect(panel(second, 'one').getAttribute('aria-labelledby')).toBe(secondTab.id)
    const id = secondTab.id
    second.remove()
    document.body.append(second)
    await settle()
    expect(secondTab.id).toBe(id)
  })

  it('moves manual focus without selecting and retains native button activation', async () => {
    const root = await mount('keyboard-activation="manual"')
    const changed = vi.fn()
    root.addEventListener('selection-change', changed)
    const input = root.querySelector('input')!
    tab(root, 'one').focus()
    expect(key(tab(root, 'one'), 'ArrowRight').defaultPrevented).toBe(true)
    expect(document.activeElement).toBe(tab(root, 'two'))
    expect(tab(root, 'two').tabIndex).toBe(0)
    expect(tab(root, 'one').tabIndex).toBe(-1)
    expect(panel(root, 'one').hidden).toBe(false)
    expect(changed).not.toHaveBeenCalled()
    expect(tab(root, 'two').type).toBe('button')
    tab(root, 'two').click()
    expect(panel(root, 'two').hidden).toBe(false)
    expect(changed).toHaveBeenCalledOnce()
    expect(root.querySelector('input')).toBe(input)
    expect(input.value).toBe('Keep me')
  })

  it('reverses horizontal arrows in RTL but keeps vertical navigation physical', async () => {
    const root = await mount()
    root.querySelector<HTMLElement>('[role="tablist"]')!.style.direction = 'rtl'
    tab(root, 'one').focus()
    key(tab(root, 'one'), 'ArrowLeft')
    expect(document.activeElement).toBe(tab(root, 'two'))
    key(tab(root, 'two'), 'ArrowRight')
    expect(document.activeElement).toBe(tab(root, 'one'))
    root.querySelector('um-tab-list')!.setAttribute('vertical', '')
    expect(key(tab(root, 'one'), 'ArrowLeft').defaultPrevented).toBe(false)
    key(tab(root, 'one'), 'ArrowDown')
    expect(document.activeElement).toBe(tab(root, 'two'))
  })

  it('keeps manual focus after unrelated updates and recovers when it becomes disabled or removed', async () => {
    const root = await mount('keyboard-activation="manual"')
    tab(root, 'one').focus()
    key(tab(root, 'one'), 'ArrowRight')
    root.setAttribute('color', 'primary')
    expect(tab(root, 'two').tabIndex).toBe(0)
    root.querySelector('um-tab[tab-id="two"]')!.setAttribute('disabled', '')
    await settle()
    expect(document.activeElement).toBe(tab(root, 'one'))
    tab(root, 'three').focus()
    root.querySelector('um-tab[tab-id="three"]')!.remove()
    await settle()
    expect(document.activeElement).toBe(tab(root, 'one'))
  })

  it('retains controlled selection on rejected manual activation and preserves the accepted value when uncontrolled', async () => {
    const root = await mount('keyboard-activation="manual" selected-key="one"')
    const changed = vi.fn()
    root.addEventListener('selection-change', changed)
    tab(root, 'one').focus()
    key(tab(root, 'one'), 'ArrowRight')
    tab(root, 'two').click()
    expect(panel(root, 'one').hidden).toBe(false)
    expect(changed).toHaveBeenCalledOnce()
    root.setAttribute('selected-key', 'three')
    root.removeAttribute('selected-key')
    expect(panel(root, 'three').hidden).toBe(false)
  })

  it('hides panels when all tabs are removed and does not resurrect removed uncontrolled selection', async () => {
    const root = await mount('default-selected-key="two"')
    const two = root.querySelector('um-tab[tab-id="two"]')!
    two.remove()
    await settle()
    expect(panel(root, 'one').hidden).toBe(false)
    root.querySelector('.tabs-list')!.append(two)
    await settle()
    expect(panel(root, 'one').hidden).toBe(false)
    root.querySelectorAll('um-tab').forEach(node => node.remove())
    await settle()
    expect([...root.querySelectorAll<HTMLElement>('.tab-panel')].every(node => node.hidden)).toBe(true)
    expect(root.querySelector<HTMLElement>('.tab-cursor')!.hidden).toBe(true)
  })

  it('honors cancelled navigation, leaves outside focus alone, and cleans up after disconnect', async () => {
    const root = await mount('keyboard-activation="manual"')
    const one = tab(root, 'one')
    one.focus()
    one.addEventListener('keydown', event => event.preventDefault(), { once: true })
    key(one, 'ArrowRight')
    expect(document.activeElement).toBe(one)
    const outside = document.createElement('button')
    document.body.append(outside)
    outside.focus()
    root.querySelector('um-tab[tab-id="one"]')!.remove()
    await settle()
    expect(document.activeElement).toBe(outside)
    root.remove()
    const two = tab(root, 'two')
    const changed = vi.fn()
    root.addEventListener('selection-change', changed)
    two.click()
    key(two, 'End')
    expect(changed).not.toHaveBeenCalled()
    document.body.append(root)
    await settle()
    two.click()
    expect(changed).not.toHaveBeenCalled() // Already the fallback selection after removal.
    tab(root, 'three').click()
    expect(changed).toHaveBeenCalledOnce()
  })
})
