import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest'
import { UmNavLink } from '../elements/um-nav-link.js'

beforeAll(() => {
  if (!customElements.get('um-nav-link')) customElements.define('um-nav-link', UmNavLink)
})
afterEach(() => document.body.replaceChildren())

function mount(attributes: Record<string, string> = {}, content = 'Courses') {
  const element = document.createElement('um-nav-link') as UmNavLink
  for (const [name, value] of Object.entries(attributes)) element.setAttribute(name, value)
  element.innerHTML = content
  document.body.append(element)
  return element
}

async function mutations() {
  await Promise.resolve()
  await Promise.resolve()
}

describe('UmNavLink', () => {
  it('sets current-page semantics only when active and clears them when it changes', () => {
    const element = mount({ href: '/courses', active: '' })
    const anchor = element.querySelector('a')!
    expect(anchor.getAttribute('href')).toBe('/courses')
    expect(anchor.dataset.active).toBe('true')
    expect(anchor.getAttribute('aria-current')).toBe('page')
    element.removeAttribute('active')
    expect(anchor.hasAttribute('data-active')).toBe(false)
    expect(anchor.hasAttribute('aria-current')).toBe(false)
    expect(element.querySelector('a')).toBe(anchor)
  })

  it('moves authored content into named slots and hides empty slots', () => {
    const element = mount({}, '<svg slot="icon"><title>Course icon</title></svg><b slot="start">New</b><em>Courses</em><strong slot="end">12</strong>')
    const anchor = element.querySelector('a')!
    expect(anchor.querySelector('.nav-link-icon')!.getAttribute('aria-hidden')).toBe('true')
    expect(anchor.querySelector('.nav-link-icon svg')).not.toBeNull()
    expect(anchor.querySelector('.nav-link-start b')!.textContent).toBe('New')
    expect(anchor.querySelector('.nav-link-label em')!.textContent).toBe('Courses')
    expect(anchor.querySelector('.nav-link-end strong')!.textContent).toBe('12')
    const plain = mount()
    expect(plain.querySelector<HTMLElement>('.nav-link-icon')!.hidden).toBe(true)
    expect(plain.querySelector<HTMLElement>('.nav-link-start')!.hidden).toBe(true)
    expect(plain.querySelector<HTMLElement>('.nav-link-end')!.hidden).toBe(true)
  })

  it('supports appended slotted nodes, reassignment and removal after connection', async () => {
    const element = mount()
    const badge = document.createElement('strong')
    badge.slot = 'end'
    badge.textContent = '12'
    element.append(badge)
    await mutations()
    const end = element.querySelector<HTMLElement>('.nav-link-end')!
    expect(end.firstChild).toBe(badge)
    expect(end.hidden).toBe(false)
    badge.slot = 'start'
    await mutations()
    expect(element.querySelector('.nav-link-start')!.firstChild).toBe(badge)
    expect(end.hidden).toBe(true)
    badge.remove()
    await mutations()
    expect(element.querySelector<HTMLElement>('.nav-link-start')!.hidden).toBe(true)
  })

  it('blocks dispatched pointer and keyboard activation on disabled nested content', () => {
    const element = mount({ href: '/courses', disabled: '' }, '<strong>Courses</strong>')
    const anchor = element.querySelector('a')!
    const click = vi.fn()
    element.addEventListener('click', click)
    anchor.addEventListener('click', click)
    expect(anchor.hasAttribute('href')).toBe(false)
    expect(anchor.getAttribute('aria-disabled')).toBe('true')
    expect(anchor.tabIndex).toBe(-1)
    for (const type of ['click', 'auxclick']) {
      const event = new MouseEvent(type, { bubbles: true, cancelable: true })
      element.querySelector('strong')!.dispatchEvent(event)
      expect(event.defaultPrevented).toBe(true)
    }
    for (const key of ['Enter', ' ']) {
      const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true })
      anchor.dispatchEvent(event)
      expect(event.defaultPrevented).toBe(true)
    }
    expect(click).not.toHaveBeenCalled()
  })

  it('restores the current destination and native activation when enabled', () => {
    const element = mount({ href: '/old', disabled: '' })
    const anchor = element.querySelector('a')!
    element.setAttribute('href', '/new')
    element.removeAttribute('disabled')
    expect(anchor.getAttribute('href')).toBe('/new')
    expect(anchor.hasAttribute('aria-disabled')).toBe(false)
    expect(anchor.hasAttribute('data-disabled')).toBe(false)
    expect(anchor.hasAttribute('tabindex')).toBe(false)
    const click = vi.fn((event: Event) => event.preventDefault())
    element.addEventListener('click', click)
    anchor.click()
    expect(click).toHaveBeenCalledOnce()
    element.removeAttribute('href')
    expect(anchor.hasAttribute('href')).toBe(false)
  })

  it('updates accessible labels, size and animation opt-out without replacing content', () => {
    const element = mount({ 'aria-label': 'Course overview', title: 'View courses', size: 'lg', 'disable-animation': '' }, '<em>Courses</em>')
    const anchor = element.querySelector('a')!
    const label = element.querySelector('em')!
    expect(anchor.getAttribute('aria-label')).toBe('Course overview')
    expect(anchor.title).toBe('View courses')
    expect(anchor.dataset.size).toBe('lg')
    expect(anchor.hasAttribute('data-disable-animation')).toBe(true)
    for (const name of ['aria-label', 'title', 'disable-animation']) element.removeAttribute(name)
    element.setAttribute('size', 'invalid')
    expect(anchor.hasAttribute('aria-label')).toBe(false)
    expect(anchor.hasAttribute('title')).toBe(false)
    expect(anchor.hasAttribute('data-disable-animation')).toBe(false)
    expect(anchor.hasAttribute('data-size')).toBe(false)
    expect(element.querySelector('em')).toBe(label)
  })

  it('reconnects with one anchor and restores disabled event guards', () => {
    const element = mount({ disabled: '' })
    const anchor = element.querySelector('a')!
    const click = vi.fn()
    anchor.addEventListener('click', click)
    element.remove()
    const detached = new MouseEvent('click', { bubbles: true, cancelable: true })
    anchor.dispatchEvent(detached)
    expect(detached.defaultPrevented).toBe(false)
    expect(click).toHaveBeenCalledOnce()
    document.body.append(element)
    const reconnected = new MouseEvent('click', { bubbles: true, cancelable: true })
    anchor.dispatchEvent(reconnected)
    expect(reconnected.defaultPrevented).toBe(true)
    expect(click).toHaveBeenCalledOnce()
    expect(element.querySelectorAll('a')).toHaveLength(1)
    expect(element.querySelector('.nav-link-label')!.textContent).toBe('Courses')
  })
})
