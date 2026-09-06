import { createRoot } from '@remix-run/component'
import type { RemixNode } from '@remix-run/component'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { Pagination } from '../pagination.js'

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
function click(container: HTMLElement, label: string) {
  container.querySelector<HTMLButtonElement>(`button[aria-label="${label}"]`)!.click()
  root.flush()
}

describe('Pagination', () => {
  it('updates uncontrolled state with current callbacks', () => {
    const first = vi.fn()
    const second = vi.fn()
    const c = mount(<Pagination total={20} defaultPage={5} showControls onPageChange={first} />)
    click(c, 'Next page')
    expect(first).toHaveBeenCalledWith(6)
    expect(c.querySelector('[aria-current]')!.textContent).toBe('6')
    root.render(<Pagination total={20} showControls onPageChange={second} />)
    click(c, 'Next page')
    expect(second).toHaveBeenCalledWith(7)
    expect(first).toHaveBeenCalledOnce()
  })
  it('notifies the parent and waits for controlled props', () => {
    const change = vi.fn()
    const c = mount(<Pagination total={5} page={2} showControls onPageChange={change} />)
    click(c, 'Next page')
    expect(change).toHaveBeenCalledWith(3)
    expect(c.querySelector('[aria-current]')!.textContent).toBe('2')
    root.render(<Pagination total={5} page={3} showControls onPageChange={change} />)
    expect(c.querySelector('[aria-current]')!.textContent).toBe('3')
  })
  it('moves focus with the page during keyboard navigation', () => {
    const c = mount(<Pagination total={20} />)
    c.querySelector<HTMLButtonElement>('[aria-current]')!.focus()
    document.activeElement!.dispatchEvent(new KeyboardEvent('keydown', { key: 'End', bubbles: true }))
    root.flush()
    expect(c.querySelector('[aria-current]')!.textContent).toBe('20')
    expect(document.activeElement).toBe(c.querySelector('[aria-current]'))
  })
  it('wraps compact controls and disables changes', () => {
    const change = vi.fn()
    const c = mount(<Pagination total={5} compact loop onPageChange={change} />)
    click(c, 'Previous page')
    expect(c.querySelector('[aria-live]')!.textContent).toBe('5 / 5')
    root.render(<Pagination total={5} compact loop disabled onPageChange={change} />)
    click(c, 'Next page')
    expect(change).toHaveBeenCalledOnce()
  })
})
