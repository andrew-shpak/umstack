import { afterEach, describe, it, expect, beforeAll } from 'vitest'
import { UmDrawer, UmDrawerHeader, UmDrawerBody, UmDrawerFooter } from '../elements/um-drawer.js'

beforeAll(() => {
  if (!customElements.get('um-drawer')) {
    customElements.define('um-drawer', UmDrawer)
  }
  if (!customElements.get('um-drawer-header')) {
    customElements.define('um-drawer-header', UmDrawerHeader)
  }
  if (!customElements.get('um-drawer-body')) {
    customElements.define('um-drawer-body', UmDrawerBody)
  }
  if (!customElements.get('um-drawer-footer')) {
    customElements.define('um-drawer-footer', UmDrawerFooter)
  }
})
afterEach(() => document.body.replaceChildren())

describe('UmDrawer', () => {
  it('renders a dialog element with class drawer', () => {
    const el = document.createElement('um-drawer') as UmDrawer
    document.body.appendChild(el)

    const dialog = el.querySelector('dialog') as HTMLDialogElement
    expect(dialog).toBeTruthy()
    expect(dialog.className).toBe('drawer')

    el.remove()
  })

  it('defaults placement to right', () => {
    const el = document.createElement('um-drawer') as UmDrawer
    document.body.appendChild(el)

    const dialog = el.querySelector('dialog') as HTMLDialogElement
    expect(dialog.dataset.placement).toBe('right')

    el.remove()
  })

  it('sets placement data attribute', () => {
    const el = document.createElement('um-drawer') as UmDrawer
    el.setAttribute('placement', 'left')
    document.body.appendChild(el)

    const dialog = el.querySelector('dialog') as HTMLDialogElement
    expect(dialog.dataset.placement).toBe('left')

    el.remove()
  })

  it('defaults size to md', () => {
    const el = document.createElement('um-drawer') as UmDrawer
    document.body.appendChild(el)

    const dialog = el.querySelector('dialog') as HTMLDialogElement
    expect(dialog.dataset.size).toBe('md')

    el.remove()
  })

  it('sets size data attribute', () => {
    const el = document.createElement('um-drawer') as UmDrawer
    el.setAttribute('size', 'lg')
    document.body.appendChild(el)

    const dialog = el.querySelector('dialog') as HTMLDialogElement
    expect(dialog.dataset.size).toBe('lg')

    el.remove()
  })

  it('renders close button by default', () => {
    const el = document.createElement('um-drawer') as UmDrawer
    document.body.appendChild(el)

    const closeBtn = el.querySelector('.drawer-close')
    expect(closeBtn).toBeTruthy()
    expect(closeBtn?.getAttribute('aria-label')).toBe('Close')

    el.remove()
  })

  it('hides close button when hide-close-button is set', () => {
    const el = document.createElement('um-drawer') as UmDrawer
    el.setAttribute('hide-close-button', '')
    document.body.appendChild(el)

    const closeBtn = el.querySelector('.drawer-close')
    expect((closeBtn as HTMLButtonElement).hidden).toBe(true)

    el.remove()
  })

  it('sets disable-animation data attribute', () => {
    const el = document.createElement('um-drawer') as UmDrawer
    el.setAttribute('disable-animation', '')
    document.body.appendChild(el)

    const dialog = el.querySelector('dialog') as HTMLDialogElement
    expect(dialog.dataset.disableAnimation).toBe('')

    el.remove()
  })

  it('sets modal semantics without dangling label references', () => {
    const el = document.createElement('um-drawer') as UmDrawer
    document.body.appendChild(el)

    const dialog = el.querySelector('dialog') as HTMLDialogElement
    expect(dialog.getAttribute('role')).toBe('dialog')
    expect(dialog.getAttribute('aria-modal')).toBe('true')
    expect(dialog.getAttribute('aria-labelledby')).toBeNull()
    expect(dialog.getAttribute('aria-describedby')).toBeNull()

    el.remove()
  })

  it('ignores close button activation while closed', () => {
    const el = document.createElement('um-drawer') as UmDrawer
    document.body.appendChild(el)

    let emitted = false
    el.addEventListener('um-open-change', (e: Event) => {
      emitted = true
      expect((e as CustomEvent).detail.open).toBe(false)
    })

    const closeBtn = el.querySelector('.drawer-close') as HTMLButtonElement
    closeBtn.click()

    expect(emitted).toBe(false)

    el.remove()
  })
})

describe('UmDrawerHeader', () => {
  it('applies drawer-header class', () => {
    const el = document.createElement('um-drawer-header') as UmDrawerHeader
    document.body.appendChild(el)

    expect(el.className).toBe('drawer-header')

    el.remove()
  })
})

describe('UmDrawerBody', () => {
  it('applies drawer-body class', () => {
    const el = document.createElement('um-drawer-body') as UmDrawerBody
    document.body.appendChild(el)

    expect(el.className).toBe('drawer-body')

    el.remove()
  })
})

describe('UmDrawerFooter', () => {
  it('applies drawer-footer class', () => {
    const el = document.createElement('um-drawer-footer') as UmDrawerFooter
    document.body.appendChild(el)

    expect(el.className).toBe('drawer-footer')

    el.remove()
  })
})
