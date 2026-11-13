import { createRoot } from '@remix-run/component'
import type { Handle, RemixNode } from '@remix-run/component'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { Accordion, AccordionItem } from '../accordion.js'
import type { AccordionProps } from '../accordion.js'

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
function view(props: AccordionProps = {}) {
  return <Accordion {...props}>
    <AccordionItem itemKey="a" title="Alpha"><input value="keep" /></AccordionItem>
    <AccordionItem itemKey="b" title="Beta">Beta content</AccordionItem>
    <AccordionItem itemKey="c" title="Gamma">Gamma content</AccordionItem>
  </Accordion>
}
const details = (container: Element, key: string) => container.querySelector<HTMLDetailsElement>(`details[data-key="${key}"]`)!
function click(container: Element, key: string) { details(container, key).querySelector('summary')!.click(); root.flush() }

describe('Accordion keyed selection', () => {
  it('uses defaults only once and retains edited content', () => {
    const changed = vi.fn()
    const container = mount(view({ defaultSelectedKeys: ['a'], onSelectionChange: changed }))
    const input = container.querySelector('input')!
    input.value = 'edited'
    click(container, 'b')
    expect(changed).toHaveBeenCalledExactlyOnceWith(['a', 'b'])
    root.render(view({ defaultSelectedKeys: ['c'], variant: 'bordered', onSelectionChange: changed }))
    root.flush()
    expect(['a', 'b', 'c'].map(key => details(container, key).open)).toEqual([true, true, false])
    expect(container.querySelector('input')).toBe(input)
    expect(input.value).toBe('edited')
  })

  it('requests controlled changes without changing disclosure and uses current callbacks', () => {
    const first = vi.fn()
    const latest = vi.fn()
    const container = mount(view({ selectionMode: 'single', selectedKeys: ['a'], onSelectionChange: first }))
    click(container, 'b')
    expect(first).toHaveBeenCalledExactlyOnceWith(['b'])
    expect(details(container, 'a').open).toBe(true)
    expect(details(container, 'b').open).toBe(false)
    root.render(view({ selectionMode: 'single', selectedKeys: ['b'], onSelectionChange: latest }))
    root.flush()
    click(container, 'c')
    expect(latest).toHaveBeenCalledExactlyOnceWith(['c'])
    expect(details(container, 'b').open).toBe(true)
    expect(details(container, 'c').open).toBe(false)
  })

  it('retains the last accepted keys when controlled ownership is released', () => {
    const container = mount(view({ selectedKeys: ['b'] }))
    root.render(view())
    root.flush()
    expect(details(container, 'b').open).toBe(true)
    click(container, 'a')
    expect(details(container, 'a').open).toBe(true)
    expect(details(container, 'b').open).toBe(true)
  })

  it('accepts controlled changes through the owner', () => {
    function Owner(handle: Handle) {
      let keys = ['a']
      return () => view({ selectionMode: 'single', selectedKeys: keys,
        onSelectionChange: next => { keys = next; handle.update() } })
    }
    const container = mount(<Owner />)
    click(container, 'b')
    expect(details(container, 'a').open).toBe(false)
    expect(details(container, 'b').open).toBe(true)
  })

  it('honors disabled keys, nonempty selection and current disabled state', () => {
    const changed = vi.fn()
    const container = mount(view({ defaultSelectedKeys: ['a'], disabledKeys: ['b'], disallowEmptySelection: true, onSelectionChange: changed }))
    click(container, 'a')
    click(container, 'b')
    expect(details(container, 'a').open).toBe(true)
    expect(details(container, 'b').open).toBe(false)
    expect(details(container, 'b').querySelector('summary')!.getAttribute('aria-disabled')).toBe('true')
    expect(changed).not.toHaveBeenCalled()
    root.render(view({ defaultSelectedKeys: ['a'], disabledKeys: [], disallowEmptySelection: true, onSelectionChange: changed }))
    root.flush()
    click(container, 'b')
    expect(changed).toHaveBeenCalledExactlyOnceWith(['a', 'b'])
  })

  it('notifies after native state is synchronized and emits once for a single-selection replacement', () => {
    const states: boolean[][] = []
    let container: HTMLElement
    container = mount(<Accordion selectionMode="single" onSelectionChange={() => states.push(['a', 'b'].map(key => details(container, key).open))}>
      <AccordionItem itemKey="a" title="Alpha" defaultOpen>Alpha</AccordionItem>
      <AccordionItem itemKey="b" title="Beta">Beta</AccordionItem>
    </Accordion>)
    click(container, 'b')
    expect(states).toEqual([[false, true]])
  })

  it('keeps nested groups independent and drops removed selected children', () => {
    const changed = vi.fn()
    const innerChanged = vi.fn()
    const container = mount(<Accordion defaultSelectedKeys={['outer']} onSelectionChange={changed}>
      <AccordionItem itemKey="outer" title="Outer">
        <Accordion defaultSelectedKeys={['a']} selectionMode="single" onSelectionChange={innerChanged}>
          <AccordionItem itemKey="a" title="Alpha">Alpha</AccordionItem>
          <AccordionItem itemKey="b" title="Beta">Beta</AccordionItem>
        </Accordion>
      </AccordionItem>
    </Accordion>)
    click(container, 'b')
    expect(innerChanged).toHaveBeenCalledExactlyOnceWith(['b'])
    expect(changed).not.toHaveBeenCalled()
    expect(details(container, 'outer').open).toBe(true)
    root.render(<Accordion defaultSelectedKeys={['outer']} onSelectionChange={changed}>
      <AccordionItem itemKey="new" title="New">New</AccordionItem>
    </Accordion>)
    root.flush()
    expect(details(container, 'new').open).toBe(false)
    expect(changed).not.toHaveBeenCalled()
  })
})
