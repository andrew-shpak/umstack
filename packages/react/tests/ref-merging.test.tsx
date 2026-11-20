import { StrictMode, act, type ReactNode, type Ref } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { Accordion } from '../src/accordion.js'
import { ScrollShadow } from '../src/scroll-shadow.js'

beforeEach(() => vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true))
afterEach(() => { vi.unstubAllGlobals(); document.body.replaceChildren() })

const components = {
  Accordion: (ref: Ref<HTMLDivElement>, label: string) => <Accordion ref={ref}>{label}</Accordion>,
  ScrollShadow: (ref: Ref<HTMLDivElement>, label: string) => <ScrollShadow ref={ref}>{label}</ScrollShadow>,
}

function mount(render: (ref: Ref<HTMLDivElement>, label: string) => ReactNode, ref: Ref<HTMLDivElement>) {
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  const draw = (label: string) => act(() => root.render(<StrictMode>{render(ref, label)}</StrictMode>))
  draw('first')
  return { container, rerender: () => draw('second'), unmount: () => act(() => root.unmount()) }
}

it.each(Object.entries(components))('%s runs a consumer ref cleanup instead of calling it with null', (_, render) => {
  const nodes: (HTMLDivElement | null)[] = []
  const cleanup = vi.fn()
  const { container, rerender, unmount } = mount(render, (node) => { nodes.push(node); return cleanup })
  const root = container.firstElementChild
  rerender()
  expect(nodes.length).toBeGreaterThan(0)
  expect(nodes.every(node => node === root)).toBe(true)
  expect(cleanup).toHaveBeenCalledTimes(nodes.length - 1)
  unmount()
  expect(cleanup).toHaveBeenCalledTimes(nodes.length)
  expect(nodes).not.toContain(null)
})

it.each(Object.entries(components))('%s still detaches callback refs without a cleanup by calling them with null', (_, render) => {
  const calls: (HTMLDivElement | null)[] = []
  const { container, rerender, unmount } = mount(render, (node) => { calls.push(node) })
  const root = container.firstElementChild
  rerender()
  expect(calls.at(-1)).toBe(root)
  unmount()
  expect(calls.at(-1)).toBeNull()
  expect(calls.filter(node => node === root)).toHaveLength(calls.filter(node => node === null).length)
})

it.each(Object.entries(components))('%s assigns and clears object refs', (_, render) => {
  const ref = { current: null as HTMLDivElement | null }
  const { container, rerender, unmount } = mount(render, ref)
  expect(ref.current).toBe(container.firstElementChild)
  rerender()
  expect(ref.current).toBe(container.firstElementChild)
  unmount()
  expect(ref.current).toBeNull()
})

it('keeps the internal ref attached alongside a consumer ref', () => {
  const { container } = mount(components.ScrollShadow, (node) => {
    if (!node) return
    Object.defineProperty(node, 'scrollHeight', { configurable: true, value: 200 })
    Object.defineProperty(node, 'clientHeight', { configurable: true, value: 100 })
  })
  expect(container.firstElementChild?.getAttribute('data-scroll')).toBe('end')
})
