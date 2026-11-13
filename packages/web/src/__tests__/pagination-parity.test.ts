import { afterEach, describe, expect, it, vi } from 'vitest'
import { UmPagination } from '../elements/um-pagination.js'

if (!customElements.get('um-pagination')) customElements.define('um-pagination', UmPagination)
afterEach(() => document.body.replaceChildren())
function mount(attributes = '') {
  document.body.innerHTML = `<um-pagination total="20" show-controls ${attributes}></um-pagination>`
  return document.querySelector<UmPagination>('um-pagination')!
}
function control(el: HTMLElement, value: string | number) {
  return el.querySelector<HTMLButtonElement>(`button[data-control="${value}"]`)!
}
function key(el: Element, value: string, options: KeyboardEventInit = {}) {
  const event = new KeyboardEvent('keydown', { key: value, bubbles: true, cancelable: true, ...options })
  el.dispatchEvent(event)
  return event
}

describe('Pagination HeroUI behavior parity', () => {
  it('updates appearance and accessible labels without replacing focused controls', () => {
    const el = mount('page="10" color="success" radius="full"')
    const current = control(el, 10)
    current.focus()
    el.getItemAriaLabel = (value, page) => `${value}: go to ${page}`
    expect(control(el, 10)).toBe(current)
    expect(document.activeElement).toBe(current)
    expect(current.getAttribute('aria-label')).toBe('10: go to 10')
    expect(el.querySelector('nav')!.dataset).toMatchObject({ color: 'success', radius: 'full' })
    el.setAttribute('color', 'warning')
    el.removeAttribute('radius')
    expect(el.querySelector('nav')!.dataset.color).toBe('warning')
    expect(el.querySelector('nav')!.dataset.radius).toBeUndefined()
    el.getItemAriaLabel = undefined
    expect(current.getAttribute('aria-label')).toBe('Page 10')
    expect(document.activeElement).toBe(current)
  })

  it('retains a focused boundary control when a window change moves its node', () => {
    const el = mount('page="10" siblings="4"')
    const last = control(el, 20)
    last.focus()
    el.setAttribute('siblings', '0')
    expect(control(el, 20)).toBe(last)
    expect(document.activeElement).toBe(last)
  })

  it('uses current configurable jumps and clamps them at page bounds', () => {
    const el = mount('page="10" dots-jump="3"')
    control(el, 'end-ellipsis').click()
    expect(el.page).toBe(13)
    el.setAttribute('dots-jump', '100')
    control(el, 'start-ellipsis').click()
    expect(el.page).toBe(1)
    el.setAttribute('dots-jump', 'invalid')
    control(el, 'end-ellipsis').click()
    expect(el.page).toBe(6)
  })

  it('recovers focus when the focused page disappears on a total or compact update', () => {
    const el = mount('page="10"')
    control(el, 10).focus()
    el.total = 4
    expect(document.activeElement).toBe(control(el, 4))
    el.setAttribute('compact', '')
    expect(document.activeElement).toBe(control(el, 'previous'))
    key(document.activeElement!, 'Home')
    expect(el.page).toBe(1)
    expect(document.activeElement).toBe(control(el, 'next'))
    expect(el.querySelector('[aria-live]')!.getAttribute('aria-atomic')).toBe('true')
  })

  it('respects cancellation and modifiers and uses RTL key direction', () => {
    const el = mount('page="10"')
    const current = control(el, 10)
    current.addEventListener('keydown', event => event.preventDefault(), { once: true })
    key(current, 'End')
    expect(el.page).toBe(10)
    expect(key(current, 'End', { ctrlKey: true }).defaultPrevented).toBe(false)
    expect(el.page).toBe(10)
    el.querySelector('nav')!.style.direction = 'rtl'
    key(current, 'ArrowRight')
    expect(el.page).toBe(9)
  })

  it('keeps one notification on reconnect and native controls out of form submission', () => {
    const el = mount('page="10"')
    const form = document.createElement('form')
    document.body.append(form)
    form.append(el)
    const submit = vi.fn(event => event.preventDefault())
    form.addEventListener('submit', submit)
    const change = vi.fn()
    el.addEventListener('um-change', change)
    control(el, 'next').click()
    expect(el.page).toBe(11)
    expect(change).toHaveBeenCalledOnce()
    expect(submit).not.toHaveBeenCalled()
    expect(el.querySelectorAll('nav')).toHaveLength(1)
  })
})
