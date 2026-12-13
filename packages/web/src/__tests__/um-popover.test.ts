import { afterEach, describe, it, expect, beforeAll } from 'vitest'
import { UmPopover } from '../elements/um-popover.js'

beforeAll(() => {
  if (!customElements.get('um-popover')) {
    customElements.define('um-popover', UmPopover)
  }
})
afterEach(() => document.body.replaceChildren())

describe('UmPopover', () => {
  it('renders trigger and popover elements', () => {
    const el = document.createElement('um-popover') as UmPopover
    el.textContent = 'Popover content'
    document.body.appendChild(el)

    const trigger = el.querySelector('.popover-trigger') as HTMLElement
    expect(trigger).toBeTruthy()
    expect(trigger.getAttribute('aria-haspopup')).toBe('dialog')

    const popover = el.querySelector('.popover') as HTMLElement
    expect(popover).toBeTruthy()
    expect(popover.getAttribute('role')).toBe('dialog')

    el.remove()
  })

  it('sets placement data attribute', () => {
    const el = document.createElement('um-popover') as UmPopover
    el.setAttribute('placement', 'top')
    document.body.appendChild(el)

    const popover = el.querySelector('.popover') as HTMLElement
    expect(popover.dataset.placement).toBe('top')

    el.remove()
  })

  it('defaults placement to bottom', () => {
    const el = document.createElement('um-popover') as UmPopover
    document.body.appendChild(el)

    const popover = el.querySelector('.popover') as HTMLElement
    expect(popover.dataset.placement).toBe('bottom')

    el.remove()
  })

  it('renders arrow when show-arrow is set', () => {
    const el = document.createElement('um-popover') as UmPopover
    el.setAttribute('show-arrow', '')
    document.body.appendChild(el)

    const arrow = el.querySelector('.popover-arrow')
    expect(arrow).toBeTruthy()
    expect(arrow?.getAttribute('aria-hidden')).toBe('true')

    el.remove()
  })

  it('sets disable-animation data attribute', () => {
    const el = document.createElement('um-popover') as UmPopover
    el.setAttribute('disable-animation', '')
    document.body.appendChild(el)

    const popover = el.querySelector('.popover') as HTMLElement
    expect(popover.dataset.disableAnimation).toBe('')

    el.remove()
  })

  it('sets custom role', () => {
    const el = document.createElement('um-popover') as UmPopover
    el.setAttribute('role', 'menu')
    document.body.appendChild(el)

    const popover = el.querySelector('.popover') as HTMLElement
    expect(popover.getAttribute('role')).toBe('menu')

    el.remove()
  })

  it('uses auto popover mode when not controlled', () => {
    const el = document.createElement('um-popover') as UmPopover
    document.body.appendChild(el)

    const popover = el.querySelector('.popover') as HTMLElement
    expect(popover.getAttribute('popover')).toBe('auto')

    const trigger = el.querySelector('.popover-trigger') as HTMLElement
    expect(trigger.getAttribute('popovertarget')).toBeTruthy()

    el.remove()
  })

  it('uses manual popover mode when controlled', () => {
    const el = document.createElement('um-popover') as UmPopover
    el.setAttribute('open', '')
    document.body.appendChild(el)

    const popover = el.querySelector('.popover') as HTMLElement
    expect(popover.getAttribute('popover')).toBe('manual')

    el.remove()
  })
})
