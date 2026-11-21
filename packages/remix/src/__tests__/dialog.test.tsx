import { createRoot, on, ref } from '@remix-run/component'
import type { Handle, RemixNode } from '@remix-run/component'
import { renderToString } from '@remix-run/component/server'
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest'
import { Modal, ModalHeader, ModalBody } from '../modal.js'
import { Drawer, DrawerHeader, DrawerBody } from '../drawer.js'
import { AlertDialog, AlertDialogHeading, AlertDialogBody } from '../alert-dialog.js'
import type { DialogProps } from '../dialog.js'

let root: ReturnType<typeof createRoot>
const prototype = HTMLDialogElement.prototype
const originalShow = Object.getOwnPropertyDescriptor(prototype, 'showModal')
const originalClose = Object.getOwnPropertyDescriptor(prototype, 'close')
beforeAll(() => {
  // jsdom has no modal top layer. Real focus, inertness and native forms are covered in Chromium.
  Object.defineProperty(prototype, 'showModal', { configurable: true, value(this: HTMLDialogElement) { this.open = true } })
  Object.defineProperty(prototype, 'close', { configurable: true, value(this: HTMLDialogElement, value = '') {
    if (!this.open) return
    this.returnValue = value
    this.open = false
    queueMicrotask(() => this.dispatchEvent(new Event('close')))
  } })
})
afterEach(() => { root?.dispose(); document.body.replaceChildren() })
afterAll(() => {
  if (originalShow) Object.defineProperty(prototype, 'showModal', originalShow)
  else Reflect.deleteProperty(prototype, 'showModal')
  if (originalClose) Object.defineProperty(prototype, 'close', originalClose)
  else Reflect.deleteProperty(prototype, 'close')
})
function mount(node: RemixNode) {
  const container = document.createElement('div')
  document.body.append(container)
  root = createRoot(container)
  root.render(node)
  root.flush()
  return container
}
const cases = [
  { kind: 'modal', Component: Modal, Heading: ModalHeader, Body: ModalBody },
  { kind: 'drawer', Component: Drawer, Heading: DrawerHeader, Body: DrawerBody },
  { kind: 'alert-dialog', Component: AlertDialog, Heading: AlertDialogHeading, Body: AlertDialogBody },
]
describe.each(cases)('$kind Remix lifecycle', ({ kind, Component, Heading, Body }) => {
  function view(props: DialogProps & { size?: 'sm' | 'lg'; dismissable?: boolean; keyboardDismissDisabled?: boolean; hideCloseButton?: boolean } = {}) {
    return <Component {...props}>
      <Heading id="title" class="custom-heading">Confirm changes</Heading>
      <Body id="message" class="custom-body"><input aria-label="Comment" /><button data-dialog-close="cancel">Cancel</button></Body>
    </Component>
  }

  it('server-renders explicit accessible associations before the native dialog opens', async () => {
    const container = document.createElement('div')
    container.innerHTML = await renderToString(view({
      defaultOpen: true, 'aria-label': 'Draft review', 'aria-labelledby': 'title', 'aria-describedby': 'message',
    }))
    const dialog = container.querySelector('dialog')!
    expect(dialog.getAttribute('aria-label')).toBe('Draft review')
    expect(dialog.getAttribute('aria-labelledby')).toBe('title')
    expect(dialog.getAttribute('aria-describedby')).toBe('message')
    expect(dialog.getAttribute('aria-modal')).toBe('true')
    expect(dialog.open).toBe(false)
  })

  it('synchronizes controlled prop updates without replacing content or caller mixins', async () => {
    const mounted = vi.fn()
    const mix = [ref(mounted)]
    const container = mount(view({ open: false, mix }))
    const dialog = container.querySelector('dialog')!
    const input = container.querySelector('input')!
    expect(dialog.open).toBe(false)
    root.render(view({ open: true, mix }))
    await root.flush()
    expect(dialog.open).toBe(true)
    input.value = 'keep this edit'
    input.focus()
    root.render(view({ open: true, size: 'lg', hideCloseButton: true, mix }))
    await root.flush()
    expect(container.querySelector('dialog')).toBe(dialog)
    expect(container.querySelector('input')).toBe(input)
    expect(input.value).toBe('keep this edit')
    expect(document.activeElement).toBe(input)
    expect(dialog.dataset.size).toBe('lg')
    expect(mounted).toHaveBeenCalledOnce()
    root.render(view({ open: false, mix }))
    await root.flush()
    expect(dialog.open).toBe(false)
  })

  it('associates existing slot IDs, updates explicit labels, and removes dangling descriptions', async () => {
    const container = mount(view())
    const dialog = container.querySelector('dialog')!
    expect(dialog.getAttribute('aria-labelledby')).toBe('title')
    expect(dialog.getAttribute('aria-describedby')).toBe('message')
    expect(container.querySelector('#title')!.classList.contains('custom-heading')).toBe(true)
    expect(dialog.getAttribute('role')).toBe(kind === 'alert-dialog' ? 'alertdialog' : 'dialog')
    root.render(view({ 'aria-label': 'Custom name', 'aria-describedby': 'external-description' }))
    await root.flush()
    expect(dialog.getAttribute('aria-label')).toBe('Custom name')
    expect(dialog.hasAttribute('aria-labelledby')).toBe(false)
    expect(dialog.getAttribute('aria-describedby')).toBe('external-description')
    root.render(view())
    await root.flush()
    expect(dialog.hasAttribute('aria-label')).toBe(false)
    expect(dialog.getAttribute('aria-labelledby')).toBe('title')
    expect(dialog.getAttribute('aria-describedby')).toBe('message')
    root.render(<Component />)
    await root.flush()
    expect(dialog.hasAttribute('aria-describedby')).toBe(false)
    expect(dialog.hasAttribute('aria-labelledby')).toBe(false)
  })

  it('closes uncontrolled dialogs once with action details and current callbacks', async () => {
    const first = vi.fn()
    const latest = vi.fn()
    const changed = vi.fn()
    const container = mount(view({ defaultOpen: true, onClose: first }))
    root.render(view({ defaultOpen: false, onClose: latest, onOpenChange: changed }))
    await root.flush()
    const dialog = container.querySelector('dialog')!
    expect(dialog.open).toBe(true)
    container.querySelector<HTMLButtonElement>('[data-dialog-close="cancel"]')!.click()
    await root.flush()
    expect(dialog.open).toBe(false)
    expect(dialog.returnValue).toBe('cancel')
    expect(first).not.toHaveBeenCalled()
    expect(changed).toHaveBeenCalledExactlyOnceWith(false, { reason: 'action', returnValue: 'cancel' })
    expect(latest).toHaveBeenCalledExactlyOnceWith({ reason: 'action', returnValue: 'cancel' })
  })

  it('keeps controlled dialogs open until the owner accepts and preserves deferred action details', async () => {
    let accept = false
    const request = vi.fn()
    const closed = vi.fn()
    function Owner(handle: Handle) {
      let open = true
      return () => view({ open, onClose: closed, onOpenChange: (next, details) => {
        request(details)
        if (accept) { open = next; handle.update() }
      } })
    }
    const container = mount(<Owner />)
    const dialog = container.querySelector('dialog')!
    container.querySelector<HTMLButtonElement>('[data-dialog-close="cancel"]')!.click()
    await root.flush()
    expect(dialog.open).toBe(true)
    expect(closed).not.toHaveBeenCalled()
    accept = true
    container.querySelector<HTMLButtonElement>('[data-dialog-close="cancel"]')!.click()
    await root.flush()
    expect(dialog.open).toBe(false)
    expect(request).toHaveBeenCalledTimes(2)
    expect(closed).toHaveBeenCalledExactlyOnceWith({ reason: 'action', returnValue: 'cancel' })
  })

  it('honors a current close guard and current keyboard policy', async () => {
    const request = vi.fn()
    const container = mount(view({ defaultOpen: true, keyboardDismissDisabled: false, onBeforeClose: () => false, onOpenChange: request }))
    const dialog = container.querySelector('dialog')!
    dialog.dispatchEvent(new Event('cancel', { cancelable: true }))
    await root.flush()
    expect(dialog.open).toBe(true)
    expect(request).not.toHaveBeenCalled()
    root.render(view({ keyboardDismissDisabled: true, onOpenChange: request }))
    await root.flush()
    dialog.dispatchEvent(new Event('cancel', { cancelable: true }))
    await root.flush()
    expect(dialog.open).toBe(true)
    root.render(view({ keyboardDismissDisabled: false, onOpenChange: request }))
    await root.flush()
    dialog.dispatchEvent(new Event('cancel', { cancelable: true }))
    await root.flush()
    expect(dialog.open).toBe(false)
    expect(request).toHaveBeenCalledExactlyOnceWith(false, { reason: 'escape', returnValue: '' })
  })

  it('submits dialog forms through the owner and retains the submitted value', async () => {
    const closed = vi.fn()
    const container = mount(<Component defaultOpen onClose={closed}><form method="dialog"><button value="saved">Save</button></form></Component>)
    const dialog = container.querySelector('dialog')!
    const form = container.querySelector('form')!
    form.dispatchEvent(new SubmitEvent('submit', { cancelable: true, bubbles: true, submitter: container.querySelector('button[value="saved"]') }))
    await root.flush()
    expect(dialog.open).toBe(false)
    expect(dialog.returnValue).toBe('saved')
    expect(closed).toHaveBeenCalledExactlyOnceWith({ reason: 'action', returnValue: 'saved' })
  })

  it('reports native closure before the close callback reopens a controlled dialog', async () => {
    const closed = vi.fn()
    const requests = vi.fn()
    function Owner(handle: Handle) {
      let open = true
      return () => view({ open, onOpenChange: next => { requests(next); open = next; handle.update() },
        onClose: details => { closed(details); open = true; handle.update() } })
    }
    const container = mount(<Owner />)
    const dialog = container.querySelector('dialog')!
    dialog.close('native-value')
    await Promise.resolve()
    await root.flush()
    expect(requests).toHaveBeenCalledExactlyOnceWith(false)
    expect(closed).toHaveBeenCalledExactlyOnceWith({ reason: 'native', returnValue: 'native-value' })
    expect(dialog.open).toBe(true)
    expect(dialog.returnValue).toBe('')
  })

  it('reopens a native close rejected by the controlled owner', async () => {
    const request = vi.fn()
    const closed = vi.fn()
    const container = mount(view({ open: true, onOpenChange: request, onClose: closed }))
    const dialog = container.querySelector('dialog')!
    dialog.close('native-value')
    await Promise.resolve()
    await root.flush()
    expect(request).toHaveBeenCalledExactlyOnceWith(false, { reason: 'native', returnValue: 'native-value' })
    expect(closed).toHaveBeenCalledExactlyOnceWith({ reason: 'native', returnValue: 'native-value' })
    expect(dialog.open).toBe(true)
    expect(dialog.returnValue).toBe('')
  })

  it('removes native listeners on unmount without notifying a close request', async () => {
    const request = vi.fn()
    const closed = vi.fn()
    const clicked = vi.fn()
    const container = mount(view({ defaultOpen: true, onOpenChange: request, onClose: closed, mix: [on('click', clicked)] }))
    const dialog = container.querySelector('dialog')!
    dialog.click()
    expect(clicked).toHaveBeenCalledOnce()
    root.dispose()
    dialog.dispatchEvent(new Event('cancel', { cancelable: true }))
    await Promise.resolve()
    expect(dialog.open).toBe(false)
    expect(request).not.toHaveBeenCalled()
    expect(closed).not.toHaveBeenCalled()
  })
})
