import { afterEach, describe, expect, it, vi } from 'vitest'
import { UmPagination } from '../elements/um-pagination.js'

customElements.define('um-pagination', UmPagination)
afterEach(() => document.body.replaceChildren())
function mount(attributes = '') {
  document.body.innerHTML = `<um-pagination total="20" show-controls ${attributes}></um-pagination>`
  return document.querySelector<UmPagination>('um-pagination')!
}
function button(el: HTMLElement, label: string) {
  return el.querySelector<HTMLButtonElement>(`button[aria-label="${label}"]`)!
}

describe('UmPagination', () => {
  it('changes pages once and reflects the current page', () => {
    const el = mount()
    const change = vi.fn()
    el.addEventListener('um-change', change)
    expect(button(el, 'Previous page').disabled).toBe(true)
    button(el, 'Next page').click()
    expect(el.page).toBe(2)
    expect(button(el, 'Page 2').getAttribute('aria-current')).toBe('page')
    expect(change).toHaveBeenCalledOnce()
    expect((change.mock.calls[0]![0] as CustomEvent).detail).toEqual({ page: 2 })
  })
  it('does not emit changes for attribute updates or selecting the current page', () => {
    const el = mount()
    const change = vi.fn()
    el.addEventListener('um-change', change)
    el.page = 5
    button(el, 'Page 5').click()
    el.total = 3
    expect(el.page).toBe(3)
    expect(button(el, 'Next page').disabled).toBe(true)
    expect(change).not.toHaveBeenCalled()
  })
  it('supports ellipsis jumps, Home and End', () => {
    const el = mount('page="10"')
    button(el, 'Jump forward').click()
    expect(el.page).toBe(15)
    const nav = el.querySelector('nav')!
    nav.dispatchEvent(new KeyboardEvent('keydown', { key: 'End', bubbles: true }))
    expect(el.page).toBe(20)
    nav.dispatchEvent(new KeyboardEvent('keydown', { key: 'Home', bubbles: true }))
    expect(el.page).toBe(1)
  })
  it('wraps controls in compact mode and respects disabled state', () => {
    const el = mount('compact loop')
    button(el, 'Previous page').click()
    expect(el.page).toBe(20)
    expect(el.querySelector('[aria-live]')!.textContent).toBe('20 / 20')
    el.setAttribute('disabled', '')
    button(el, 'Next page').click()
    el.querySelector('nav')!.dispatchEvent(new KeyboardEvent('keydown', { key: 'Home', bubbles: true }))
    expect(el.page).toBe(20)
    expect([...el.querySelectorAll('button')].every(node => node.disabled)).toBe(true)
  })
  it('does not duplicate markup or listeners after reconnecting', () => {
    const el = mount()
    el.remove()
    document.body.append(el)
    button(el, 'Next page').click()
    expect(el.page).toBe(2)
    expect(el.querySelectorAll('nav')).toHaveLength(1)
  })
})
