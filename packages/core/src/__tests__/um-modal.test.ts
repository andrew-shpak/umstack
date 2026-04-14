import { describe, it, expect, beforeAll, vi } from 'vitest'
import { UmModal } from '../elements/um-modal.js'
import { UmModalHeader } from '../elements/um-modal-header.js'
import { UmModalBody } from '../elements/um-modal-body.js'
import { UmModalFooter } from '../elements/um-modal-footer.js'

beforeAll(() => {
  if (!customElements.get('um-modal')) {
    customElements.define('um-modal', UmModal)
  }
  if (!customElements.get('um-modal-header')) {
    customElements.define('um-modal-header', UmModalHeader)
  }
  if (!customElements.get('um-modal-body')) {
    customElements.define('um-modal-body', UmModalBody)
  }
  if (!customElements.get('um-modal-footer')) {
    customElements.define('um-modal-footer', UmModalFooter)
  }
})

describe('UmModal', () => {
  it('creates a dialog element', () => {
    const el = document.createElement('um-modal') as UmModal
    document.body.appendChild(el)

    const dialog = el.querySelector('dialog.modal') as HTMLDialogElement
    expect(dialog).toBeTruthy()
    expect(dialog.getAttribute('role')).toBe('dialog')
    expect(dialog.getAttribute('aria-modal')).toBe('true')

    el.remove()
  })

  it('sets default data attributes', () => {
    const el = document.createElement('um-modal') as UmModal
    document.body.appendChild(el)

    const dialog = el.querySelector('dialog') as HTMLElement
    expect(dialog.dataset.size).toBe('md')
    expect(dialog.dataset.radius).toBe('lg')
    expect(dialog.dataset.placement).toBe('auto')
    expect(dialog.dataset.shadow).toBe('lg')
    expect(dialog.dataset.backdrop).toBe('opaque')
    expect(dialog.dataset.scrollBehavior).toBe('normal')

    el.remove()
  })

  it('sets custom data attributes', () => {
    const el = document.createElement('um-modal') as UmModal
    el.setAttribute('size', 'lg')
    el.setAttribute('radius', 'sm')
    el.setAttribute('placement', 'center')
    el.setAttribute('shadow', 'md')
    el.setAttribute('backdrop', 'blur')
    el.setAttribute('scroll-behavior', 'inside')
    document.body.appendChild(el)

    const dialog = el.querySelector('dialog') as HTMLElement
    expect(dialog.dataset.size).toBe('lg')
    expect(dialog.dataset.radius).toBe('sm')
    expect(dialog.dataset.placement).toBe('center')
    expect(dialog.dataset.shadow).toBe('md')
    expect(dialog.dataset.backdrop).toBe('blur')
    expect(dialog.dataset.scrollBehavior).toBe('inside')

    el.remove()
  })

  it('renders close button by default', () => {
    const el = document.createElement('um-modal') as UmModal
    document.body.appendChild(el)

    const closeBtn = el.querySelector('.modal-close-btn')
    expect(closeBtn).toBeTruthy()

    el.remove()
  })

  it('dispatches um-open-change on close button click', () => {
    const el = document.createElement('um-modal') as UmModal
    document.body.appendChild(el)

    const handler = vi.fn()
    el.addEventListener('um-open-change', handler)

    const closeBtn = el.querySelector('.modal-close-btn') as HTMLButtonElement
    closeBtn.click()

    expect(handler).toHaveBeenCalledTimes(1)
    expect(handler.mock.calls[0][0].detail).toEqual({ open: false })

    el.remove()
  })

  it('hides close button when hide-close-button is set', () => {
    const el = document.createElement('um-modal') as UmModal
    el.setAttribute('hide-close-button', '')
    document.body.appendChild(el)

    const closeBtn = el.querySelector('.modal-close-btn')
    expect(closeBtn).toBeNull()

    el.remove()
  })

  it('sets aria-labelledby and aria-describedby', () => {
    const el = document.createElement('um-modal') as UmModal
    document.body.appendChild(el)

    const dialog = el.querySelector('dialog') as HTMLElement
    expect(dialog.getAttribute('aria-labelledby')).toBeTruthy()
    expect(dialog.getAttribute('aria-describedby')).toBeTruthy()

    el.remove()
  })

  it('dispatches um-open-change on backdrop click', () => {
    const el = document.createElement('um-modal') as UmModal
    document.body.appendChild(el)

    const handler = vi.fn()
    el.addEventListener('um-open-change', handler)

    const dialog = el.querySelector('dialog') as HTMLDialogElement
    // Simulate a click where target === dialog (backdrop click)
    dialog.dispatchEvent(new MouseEvent('click', { bubbles: true }))

    expect(handler).toHaveBeenCalledTimes(1)
    expect(handler.mock.calls[0][0].detail).toEqual({ open: false })

    el.remove()
  })

  it('does not dispatch on backdrop click when no-dismiss', () => {
    const el = document.createElement('um-modal') as UmModal
    el.setAttribute('no-dismiss', '')
    document.body.appendChild(el)

    const handler = vi.fn()
    el.addEventListener('um-open-change', handler)

    const dialog = el.querySelector('dialog') as HTMLDialogElement
    dialog.dispatchEvent(new MouseEvent('click', { bubbles: true }))

    expect(handler).not.toHaveBeenCalled()

    el.remove()
  })

  it('dispatches um-open-change on cancel event', () => {
    const el = document.createElement('um-modal') as UmModal
    document.body.appendChild(el)

    const handler = vi.fn()
    el.addEventListener('um-open-change', handler)

    const dialog = el.querySelector('dialog') as HTMLDialogElement
    const cancelEvent = new Event('cancel', { cancelable: true })
    dialog.dispatchEvent(cancelEvent)

    expect(handler).toHaveBeenCalledTimes(1)
    expect(cancelEvent.defaultPrevented).toBe(true)

    el.remove()
  })

  it('does not dispatch on cancel when no-keyboard-dismiss', () => {
    const el = document.createElement('um-modal') as UmModal
    el.setAttribute('no-keyboard-dismiss', '')
    document.body.appendChild(el)

    const handler = vi.fn()
    el.addEventListener('um-open-change', handler)

    const dialog = el.querySelector('dialog') as HTMLDialogElement
    const cancelEvent = new Event('cancel', { cancelable: true })
    dialog.dispatchEvent(cancelEvent)

    expect(handler).not.toHaveBeenCalled()

    el.remove()
  })

  it('sets disable-animation data attribute', () => {
    const el = document.createElement('um-modal') as UmModal
    el.setAttribute('disable-animation', '')
    document.body.appendChild(el)

    const dialog = el.querySelector('dialog') as HTMLElement
    expect('disableAnimation' in dialog.dataset).toBe(true)

    el.remove()
  })
})

describe('UmModalHeader', () => {
  it('sets class to modal-header', () => {
    const el = document.createElement('um-modal-header') as UmModalHeader
    document.body.appendChild(el)

    expect(el.className).toBe('modal-header')

    el.remove()
  })
})

describe('UmModalBody', () => {
  it('sets class to modal-body', () => {
    const el = document.createElement('um-modal-body') as UmModalBody
    document.body.appendChild(el)

    expect(el.className).toBe('modal-body')

    el.remove()
  })
})

describe('UmModalFooter', () => {
  it('sets class to modal-footer', () => {
    const el = document.createElement('um-modal-footer') as UmModalFooter
    document.body.appendChild(el)

    expect(el.className).toBe('modal-footer')

    el.remove()
  })
})
