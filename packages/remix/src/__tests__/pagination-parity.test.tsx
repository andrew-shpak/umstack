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
function control(el: HTMLElement, value: string | number) {
  return el.querySelector<HTMLButtonElement>(`button[data-control="${value}"]`)!
}
function key(el: Element, value: string, options: KeyboardEventInit = {}) {
  const event = new KeyboardEvent('keydown', { key: value, bubbles: true, cancelable: true, ...options })
  el.dispatchEvent(event)
  root.flush()
  return event
}

describe('Pagination HeroUI behavior parity', () => {
  it('uses shared labels, jumps, appearance, and custom content inside native buttons', () => {
    const change = vi.fn()
    const el = mount(<form><Pagination total={30} defaultPage={10} dotsJump={3} showControls color="success" radius="full"
      getItemAriaLabel={(value, page) => `${value}: ${page}`}
      classNames={{ base: 'base-custom', item: 'item-custom', next: 'next-custom' }}
      renderItem={item => <strong>{item.text}</strong>} onPageChange={change} /></form>)
    const nav = el.querySelector('nav')!
    expect(nav.dataset).toMatchObject({ color: 'success', radius: 'full' })
    expect(nav.classList.contains('base-custom')).toBe(true)
    expect(control(el, 'next').className).toContain('next-custom')
    expect(control(el, 10).querySelector('strong')?.textContent).toBe('10')
    expect(control(el, 'end-ellipsis').getAttribute('aria-label')).toBe('end-ellipsis: 13')
    const submit = vi.fn(event => event.preventDefault())
    el.querySelector('form')!.addEventListener('submit', submit)
    control(el, 'end-ellipsis').querySelector('strong')!.click()
    root.flush()
    expect(change).toHaveBeenCalledWith(13)
    expect(control(el, 13).getAttribute('aria-current')).toBe('page')
    expect(submit).not.toHaveBeenCalled()
  })

  it('retains focused page identity across label and appearance updates', () => {
    const el = mount(<Pagination total={20} page={10} />)
    const current = control(el, 10)
    current.focus()
    root.render(<Pagination total={20} page={10} color="danger" radius="sm" getItemAriaLabel={(_, page) => `Open ${page}`} />)
    root.flush()
    expect(control(el, 10)).toBe(current)
    expect(document.activeElement).toBe(current)
    expect(current.getAttribute('aria-label')).toBe('Open 10')
  })

  it('recovers focus when a focused page leaves the rendered range', () => {
    const el = mount(<Pagination total={20} page={10} />)
    control(el, 10).focus()
    root.render(<Pagination total={4} page={10} />)
    root.flush()
    expect(document.activeElement).toBe(control(el, 4))
  })

  it('focuses compact navigation controls and renders a custom live summary', () => {
    const el = mount(<Pagination total={5} defaultPage={3} compact renderSummary={(page, total) => <b>{page} of {total}</b>} />)
    control(el, 'next').focus()
    key(document.activeElement!, 'Home')
    expect(control(el, 'previous').disabled).toBe(true)
    expect(document.activeElement).toBe(control(el, 'next'))
    expect(el.querySelector('[aria-live]')!.textContent).toBe('1 of 5')
    expect(el.querySelector('[aria-live]')!.getAttribute('aria-atomic')).toBe('true')
    key(document.activeElement!, 'End')
    expect(document.activeElement).toBe(control(el, 'previous'))
    expect(el.querySelector('[aria-live]')!.textContent).toBe('5 of 5')
  })

  it('keeps rejected controlled selection and focus on the owner-selected page', () => {
    const change = vi.fn()
    const el = mount(<Pagination total={20} page={10} onPageChange={change} />)
    control(el, 10).focus()
    key(document.activeElement!, 'End')
    expect(change).toHaveBeenCalledWith(20)
    expect(document.activeElement).toBe(control(el, 10))
    expect(control(el, 10).getAttribute('aria-current')).toBe('page')
  })

  it('ignores canceled and modified keys and handles RTL navigation', () => {
    const change = vi.fn()
    const el = mount(<Pagination total={20} defaultPage={10} onPageChange={change} />)
    const current = control(el, 10)
    current.addEventListener('keydown', event => event.preventDefault(), { once: true })
    key(current, 'End')
    expect(change).not.toHaveBeenCalled()
    expect(key(current, 'End', { metaKey: true }).defaultPrevented).toBe(false)
    expect(change).not.toHaveBeenCalled()
    el.querySelector('nav')!.style.direction = 'rtl'
    key(current, 'ArrowLeft')
    expect(change).toHaveBeenCalledWith(11)
  })

  it('uses the latest custom labels, jump distance, and callbacks after rerender', () => {
    const first = vi.fn()
    const second = vi.fn()
    const el = mount(<Pagination total={30} page={10} dotsJump={3} onPageChange={first} />)
    root.render(<Pagination total={30} page={10} dotsJump={7} onPageChange={second} getItemAriaLabel={(_, page) => `Target ${page}`} />)
    root.flush()
    expect(control(el, 'end-ellipsis').getAttribute('aria-label')).toBe('Target 17')
    control(el, 'end-ellipsis').click()
    root.flush()
    expect(first).not.toHaveBeenCalled()
    expect(second).toHaveBeenCalledWith(17)
  })
})
