import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest'
import { UmModal } from '../elements/um-modal.js'
import { UmModalHeader } from '../elements/um-modal-header.js'
import { UmModalBody } from '../elements/um-modal-body.js'
import { UmDrawer, UmDrawerHeader, UmDrawerBody } from '../elements/um-drawer.js'
import { UmAlertDialog, UmAlertDialogHeading, UmAlertDialogBody } from '../elements/um-alert-dialog.js'
import type { UmDialogBase } from '../elements/dialog.js'

const prototype = HTMLDialogElement.prototype
const originalShow = Object.getOwnPropertyDescriptor(prototype, 'showModal')
const originalClose = Object.getOwnPropertyDescriptor(prototype, 'close')

beforeAll(() => {
  // jsdom supplies no modal top layer. Browser tests establish actual focus and layout.
  Object.defineProperty(prototype, 'showModal', { configurable: true, value(this: HTMLDialogElement) { this.open = true } })
  Object.defineProperty(prototype, 'close', { configurable: true, value(this: HTMLDialogElement, value = '') {
    if (!this.open) return
    this.returnValue = value
    this.open = false
    queueMicrotask(() => this.dispatchEvent(new Event('close')))
  } })
  for (const [name, element] of Object.entries({
    'um-modal': UmModal, 'um-modal-header': UmModalHeader, 'um-modal-body': UmModalBody,
    'um-drawer': UmDrawer, 'um-drawer-header': UmDrawerHeader, 'um-drawer-body': UmDrawerBody,
    'um-alert-dialog': UmAlertDialog, 'um-alert-dialog-heading': UmAlertDialogHeading, 'um-alert-dialog-body': UmAlertDialogBody,
  })) if (!customElements.get(name)) customElements.define(name, element)
})
afterEach(() => document.body.replaceChildren())
afterAll(() => {
  if (originalShow) Object.defineProperty(prototype, 'showModal', originalShow)
  else Reflect.deleteProperty(prototype, 'showModal')
  if (originalClose) Object.defineProperty(prototype, 'close', originalClose)
  else Reflect.deleteProperty(prototype, 'close')
})

describe.each(['modal', 'drawer', 'alert-dialog'])('%s lifecycle', kind => {
  function mount() {
    const host = document.createElement(`um-${kind}`) as UmDialogBase
    const headingTag = `um-${kind}-${kind === 'alert-dialog' ? 'heading' : 'header'}`
    host.innerHTML = `<${headingTag} id="title" class="custom-title">Confirm</${headingTag}>
      <um-${kind}-body id="message" class="custom-body"><input value="initial"><button data-dialog-close="cancel">Cancel</button></um-${kind}-body>`
    document.body.append(host)
    return { host, dialog: host.querySelector('dialog')!, input: host.querySelector('input')! }
  }

  it('preserves children, values, IDs and classes across styling and reconnects', async () => {
    const { host, dialog, input } = mount()
    host.showModal()
    input.value = 'edited'
    host.setAttribute('size', 'lg')
    host.setAttribute('placement', 'bottom')
    expect(host.querySelector('dialog')).toBe(dialog)
    expect(host.querySelector('input')).toBe(input)
    expect(input.value).toBe('edited')
    expect(dialog.getAttribute('aria-labelledby')).toBe('title')
    expect(dialog.getAttribute('aria-describedby')).toBe('message')
    expect(host.querySelector('#title')!.classList.contains('custom-title')).toBe(true)
    host.remove()
    document.body.append(host)
    await Promise.resolve()
    expect(dialog.open).toBe(true)
    expect(host.querySelector('input')).toBe(input)
    const requested = vi.fn()
    host.addEventListener('um-open-change', requested)
    host.querySelector<HTMLButtonElement>('[data-dialog-close="cancel"]')!.click()
    expect(requested).toHaveBeenCalledTimes(1)
    expect(host.open).toBe(false)
  })

  it('refreshes automatic labels and adopts children appended after mounting', async () => {
    const { host, dialog } = mount()
    host.querySelector('#title')!.id = 'new-title'
    host.querySelector('#message')!.remove()
    await Promise.resolve()
    expect(dialog.getAttribute('aria-labelledby')).toBe('new-title')
    expect(dialog.hasAttribute('aria-describedby')).toBe(false)
    const body = document.createElement(`um-${kind}-body`)
    body.textContent = 'Updated message'
    host.append(body)
    await Promise.resolve()
    expect(dialog.contains(body)).toBe(true)
    expect(dialog.getAttribute('aria-describedby')).toBe(body.id)
    host.setAttribute('aria-label', 'Explicit label')
    expect(dialog.hasAttribute('aria-labelledby')).toBe(false)
    expect(dialog.getAttribute('aria-label')).toBe('Explicit label')
    host.setAttribute('aria-labelledby', 'external-title')
    expect(dialog.getAttribute('aria-labelledby')).toBe('external-title')
  })

  it('allows close requests to be canceled and preserves programmatic return values', async () => {
    const { host, dialog } = mount()
    const closed = vi.fn()
    host.addEventListener('um-close', closed)
    host.addEventListener('um-open-change', event => event.preventDefault(), { once: true })
    host.showModal()
    host.requestClose()
    expect(host.open).toBe(true)
    expect(closed).not.toHaveBeenCalled()
    host.close('saved')
    await Promise.resolve()
    expect(dialog.open).toBe(false)
    expect(dialog.returnValue).toBe('saved')
    expect(closed).toHaveBeenCalledTimes(1)
    expect((closed.mock.calls[0]![0] as CustomEvent).detail).toEqual({ reason: 'programmatic', returnValue: 'saved' })
  })

  it('submits dialog forms through the cancelable close contract', async () => {
    const { host, dialog } = mount()
    const form = document.createElement('form')
    form.method = 'dialog'
    form.innerHTML = '<button value="confirmed">Confirm</button>'
    dialog.append(form)
    const requested = vi.fn()
    const closed = vi.fn()
    host.addEventListener('um-open-change', requested)
    host.addEventListener('um-close', closed)
    host.showModal()
    form.dispatchEvent(new SubmitEvent('submit', { bubbles: true, cancelable: true, submitter: form.querySelector('button') }))
    await Promise.resolve()
    expect(host.open).toBe(false)
    expect(dialog.returnValue).toBe('confirmed')
    expect(requested).toHaveBeenCalledTimes(1)
    expect(closed).toHaveBeenCalledTimes(1)
    expect((closed.mock.calls[0]![0] as CustomEvent).detail).toEqual({ reason: 'action', returnValue: 'confirmed' })
    host.showModal()
    expect(dialog.returnValue).toBe('')
    form.addEventListener('submit', event => event.preventDefault(), { once: true })
    form.dispatchEvent(new SubmitEvent('submit', { bubbles: true, cancelable: true }))
    expect(dialog.open).toBe(true)
    expect(requested).toHaveBeenCalledTimes(1)
  })

  it('keeps native close and rapid reopen events in sync without duplicate notifications', async () => {
    const { host, dialog } = mount()
    const closed = vi.fn()
    host.addEventListener('um-close', closed)
    host.showModal()
    host.close('first')
    host.showModal()
    await Promise.resolve()
    expect(host.open).toBe(true)
    expect(dialog.open).toBe(true)
    expect(closed).toHaveBeenCalledTimes(1)
    dialog.close('native-result')
    await Promise.resolve()
    expect(host.open).toBe(false)
    expect(closed).toHaveBeenCalledTimes(2)
    expect((closed.mock.calls[1]![0] as CustomEvent).detail).toEqual({ reason: 'native', returnValue: 'native-result' })
  })

  it('uses the current keyboard dismissal policy', () => {
    const { host, dialog } = mount()
    host.showModal()
    dialog.dispatchEvent(new Event('cancel', { cancelable: true }))
    expect(host.open).toBe(kind === 'alert-dialog')
    host.showModal()
    host.setAttribute('no-keyboard-dismiss', '')
    dialog.dispatchEvent(new Event('cancel', { cancelable: true }))
    expect(host.open).toBe(true)
    host.removeAttribute('no-keyboard-dismiss')
    host.setAttribute('keyboard-dismiss', '')
    dialog.dispatchEvent(new Event('cancel', { cancelable: true }))
    expect(host.open).toBe(false)
  })

  it('preserves a new opening initiated by the close callback', async () => {
    const { host, dialog } = mount()
    host.showModal()
    host.addEventListener('um-close', () => {
      host.open = false
      host.showModal()
    }, { once: true })
    dialog.close('previous')
    await Promise.resolve()
    expect(host.open).toBe(true)
    expect(dialog.open).toBe(true)
    expect(dialog.returnValue).toBe('')
  })

  it('requires both pointer endpoints outside the dialog to dismiss', () => {
    const { host, dialog } = mount()
    vi.spyOn(dialog, 'getBoundingClientRect').mockReturnValue({ left: 100, right: 300, top: 100, bottom: 300 } as DOMRect)
    const pointer = (start: number, end: number) => {
      dialog.dispatchEvent(new MouseEvent('pointerdown', { clientX: start, clientY: start }))
      dialog.dispatchEvent(new MouseEvent('click', { clientX: end, clientY: end }))
    }
    host.showModal()
    pointer(50, 50)
    expect(host.open).toBe(kind === 'alert-dialog')
    host.showModal()
    host.setAttribute('dismissable', '')
    pointer(150, 150)
    expect(host.open).toBe(true)
    pointer(150, 50)
    expect(host.open).toBe(true)
    pointer(50, 50)
    expect(host.open).toBe(false)
  })
})
