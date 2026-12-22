import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest'
import { UmAccordion, UmAccordionItem } from '../elements/um-accordion.js'

beforeAll(() => {
  if (!customElements.get('um-accordion')) customElements.define('um-accordion', UmAccordion)
  if (!customElements.get('um-accordion-item')) customElements.define('um-accordion-item', UmAccordionItem)
})
afterEach(() => document.body.replaceChildren())
const settle = async () => { await Promise.resolve(); await Promise.resolve() }
function mount(attributes = '') {
  const host = document.createElement('div')
  host.innerHTML = `<um-accordion ${attributes}>
    <um-accordion-item item-key="a" title="Alpha"><input value="keep"></um-accordion-item>
    <um-accordion-item item-key="b" title="Beta">Beta content</um-accordion-item>
    <um-accordion-item item-key="c" title="Gamma">Gamma content</um-accordion-item>
  </um-accordion>`
  document.body.append(host)
  return host.querySelector<UmAccordion>('um-accordion')!
}
const details = (root: Element, key: string) => root.querySelector<HTMLDetailsElement>(`details[data-key="${key}"]`)!
const click = (root: Element, key: string) => details(root, key).querySelector('summary')!.click()

describe('Accordion keyed selection', () => {
  it('applies default keys once and preserves edited content across state and style updates', async () => {
    const root = mount(`default-selected-keys='["a"]'`)
    await settle()
    const input = root.querySelector('input')!
    input.value = 'edited'
    click(root, 'b')
    expect(root.selectedKeys).toEqual(['a', 'b'])
    root.setAttribute('default-selected-keys', '["c"]')
    root.setAttribute('variant', 'bordered')
    expect(root.selectedKeys).toEqual(['a', 'b'])
    expect(root.querySelector('input')).toBe(input)
    expect(input.value).toBe('edited')
  })

  it('reports a single requested change and restores rejected controlled native toggles', async () => {
    const root = mount(`selection-mode="single" selected-keys='["a"]'`)
    await settle()
    const changed = vi.fn()
    root.addEventListener('selection-change', changed)
    click(root, 'b')
    expect(changed).toHaveBeenCalledOnce()
    expect((changed.mock.calls[0]![0] as CustomEvent).detail).toEqual({ keys: ['b'] })
    expect(details(root, 'a').open).toBe(true)
    expect(details(root, 'b').open).toBe(false)
    root.selectedKeys = ['b']
    expect(details(root, 'b').open).toBe(true)
    details(root, 'a').open = true
    details(root, 'a').dispatchEvent(new Event('toggle'))
    expect(details(root, 'a').open).toBe(false)
    expect(changed).toHaveBeenCalledTimes(2)
    await settle()
    expect(changed).toHaveBeenCalledTimes(2)
  })

  it('retains accepted keys when controlled ownership is released', async () => {
    const root = mount(`selected-keys='["b"]'`)
    await settle()
    root.removeAttribute('selected-keys')
    expect(details(root, 'b').open).toBe(true)
    click(root, 'a')
    expect(root.selectedKeys).toEqual(['b', 'a'])
  })

  it('freezes an already-open item when it becomes disabled', async () => {
    const root = mount(`default-selected-keys='["a"]'`)
    await settle()
    root.querySelector('um-accordion-item')!.setAttribute('disabled', '')
    await settle()
    expect(details(root, 'a').open).toBe(true)
    click(root, 'a')
    expect(details(root, 'a').open).toBe(true)
  })

  it('synchronizes accepted selection before sending a single change event', async () => {
    const root = mount(`selection-mode="single" default-selected-keys='["a"]'`)
    await settle()
    const observed: boolean[][] = []
    root.addEventListener('selection-change', () => observed.push(['a', 'b'].map(key => details(root, key).open)))
    click(root, 'b')
    expect(observed).toEqual([[false, true]])
    await settle()
    expect(observed).toHaveLength(1)
  })

  it('skips disabled keys and keeps the last open item when empty selection is forbidden', async () => {
    const root = mount(`default-selected-keys='["a"]' disabled-keys='["b"]' disallow-empty-selection`)
    await settle()
    const changed = vi.fn()
    root.addEventListener('selection-change', changed)
    click(root, 'a')
    click(root, 'b')
    expect(root.selectedKeys).toEqual(['a'])
    expect(details(root, 'b').querySelector('summary')!.getAttribute('aria-disabled')).toBe('true')
    expect(changed).not.toHaveBeenCalled()
    root.disabledKeys = []
    click(root, 'b')
    expect(root.selectedKeys).toEqual(['a', 'b'])
  })

  it('keeps controlled disabled items expanded without toggle loops', async () => {
    const root = mount(`selected-keys='["a"]' disabled-keys='["a"]'`)
    await settle()
    expect(details(root, 'a').open).toBe(true)
    click(root, 'a')
    await settle()
    expect(details(root, 'a').open).toBe(true)
  })

  it('handles dynamically appended children and reconnects without duplicate callbacks', async () => {
    const root = mount(`selection-mode="single" default-selected-keys='["a"]'`)
    await settle()
    const child = document.createElement('um-accordion-item')
    child.setAttribute('item-key', 'd')
    child.setAttribute('title', 'Delta')
    root.append(child)
    await settle()
    root.remove()
    document.body.append(root)
    await settle()
    const changed = vi.fn()
    root.addEventListener('selection-change', changed)
    click(root, 'd')
    expect(root.selectedKeys).toEqual(['d'])
    expect(changed).toHaveBeenCalledOnce()
  })
})
