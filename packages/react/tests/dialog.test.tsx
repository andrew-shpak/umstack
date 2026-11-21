import { StrictMode, act, type ReactNode } from 'react'
import { createRoot, hydrateRoot, type Root } from 'react-dom/client'
import { renderToString } from 'react-dom/server'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { AlertDialog, AlertDialogBody, AlertDialogHeading } from '../src/alert-dialog.js'
import { Drawer, DrawerBody, DrawerHeader } from '../src/drawer.js'
import { Modal, ModalBody, ModalHeader } from '../src/modal.js'
import type { DialogCloseDetails } from '@umstack/core'

const roots: Root[] = []
const showModal = vi.fn(function (this: HTMLDialogElement) {
  this.open = true
})
const close = vi.fn(function (this: HTMLDialogElement, value?: string) {
  this.open = false
  if (value !== undefined) this.returnValue = value
})

beforeEach(() => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  vi.clearAllMocks()
  Object.defineProperties(HTMLDialogElement.prototype, {
    showModal: { value: showModal, configurable: true },
    close: { value: close, configurable: true },
  })
})

afterEach(async () => {
  await act(() => { for (const root of roots.splice(0)) root.unmount() })
  Reflect.deleteProperty(HTMLDialogElement.prototype, 'showModal')
  Reflect.deleteProperty(HTMLDialogElement.prototype, 'close')
  document.body.replaceChildren()
  vi.unstubAllGlobals()
})

function createContainer() {
  const container = document.createElement('div')
  document.body.append(container)
  return container
}

function mount() {
  const container = createContainer()
  const root = createRoot(container)
  roots.push(root)
  return {
    container,
    render: (content: ReactNode) => act(() => root.render(<StrictMode>{content}</StrictMode>)),
  }
}

const fixtures = [
  { name: 'Modal', Component: Modal, Heading: ModalHeader, Body: ModalBody, closeProps: (onClose: (details: DialogCloseDetails) => void) => ({ onClose }) },
  { name: 'Drawer', Component: Drawer, Heading: DrawerHeader, Body: DrawerBody, closeProps: (onAfterClose: (details: DialogCloseDetails) => void) => ({ onAfterClose }) },
  { name: 'AlertDialog', Component: AlertDialog, Heading: AlertDialogHeading, Body: AlertDialogBody, closeProps: (onClose: (details: DialogCloseDetails) => void) => ({ onClose }) },
] as const

it.each(fixtures)('$name uses native slots, initial focus and one-time defaultOpen', async ({ Component, Heading, Body, closeProps }) => {
  const onOpenChange = vi.fn()
  const onClose = vi.fn()
  const { container, render } = mount()
  const opener = document.createElement('button')
  document.body.prepend(opener)
  opener.focus()
  const draw = () => (
    <Component defaultOpen onOpenChange={onOpenChange} {...closeProps(onClose)} initialFocus="#cancel">
      <Heading id="title">Confirm your edits</Heading>
      <Body>Keep your draft edits?</Body>
      <button type="button" id="cancel" data-dialog-close="cancel">Cancel</button>
    </Component>
  )

  await render(draw())
  const dialog = container.querySelector('dialog')!
  const cancel = dialog.querySelector<HTMLButtonElement>('#cancel')!
  const body = dialog.querySelector<HTMLElement>('[class$="-body"]')!
  expect(dialog.open).toBe(true)
  expect(dialog.getAttribute('aria-labelledby')).toBe('title')
  expect(body.id).toBeTruthy()
  expect(dialog.getAttribute('aria-describedby')).toBe(body.id)
  expect(document.activeElement).toBe(cancel)

  await act(() => cancel.click())
  expect(onOpenChange).toHaveBeenCalledExactlyOnceWith(false, { reason: 'action', returnValue: 'cancel' })
  expect(onClose).toHaveBeenCalledExactlyOnceWith({ reason: 'action', returnValue: 'cancel' })
  expect(dialog.open).toBe(false)
  expect(document.activeElement).toBe(opener)

  await render(draw())
  expect(container.querySelector('dialog')).toBe(dialog)
  expect(dialog.open).toBe(false)
})

it.each(fixtures)('$name reports a close only when the controlled owner commits it', async ({ Component, closeProps }) => {
  const stale = vi.fn()
  const onOpenChange = vi.fn()
  const onClose = vi.fn()
  const { container, render } = mount()
  const draw = (open: boolean, onRequest: typeof onOpenChange) => (
    <Component open={open} onOpenChange={onRequest} {...closeProps(onClose)}>
      <form method="dialog"><button value="saved">Save</button></form>
    </Component>
  )
  await render(draw(true, stale))
  await render(draw(true, onOpenChange))
  const dialog = container.querySelector('dialog')!
  const form = dialog.querySelector('form')!
  const submitter = form.querySelector('button')!
  const event = new SubmitEvent('submit', { bubbles: true, cancelable: true, submitter })

  await act(() => { form.dispatchEvent(event) })
  expect(event.defaultPrevented).toBe(true)
  expect(stale).not.toHaveBeenCalled()
  expect(onOpenChange).toHaveBeenCalledExactlyOnceWith(false, { reason: 'action', returnValue: 'saved' })
  expect(onClose).not.toHaveBeenCalled()
  expect(dialog.open).toBe(true)

  await render(draw(false, onOpenChange))
  expect(dialog.open).toBe(false)
  expect(onClose).toHaveBeenCalledExactlyOnceWith({ reason: 'action', returnValue: 'saved' })
})

it('restores a controlled alert dialog after a rejected native close', async () => {
  const beforeClose = vi.fn(() => false)
  const onOpenChange = vi.fn()
  const onClose = vi.fn()
  const { container, render } = mount()
  await render(<AlertDialog open onBeforeClose={beforeClose} onOpenChange={onOpenChange} onClose={onClose} />)
  const dialog = container.querySelector('dialog')!
  await act(() => {
    dialog.close('native')
    dialog.dispatchEvent(new Event('close'))
  })
  expect(dialog.open).toBe(true)
  expect(beforeClose).toHaveBeenCalledExactlyOnceWith({ reason: 'native', returnValue: 'native' })
  expect(onClose).toHaveBeenCalledExactlyOnceWith({ reason: 'native', returnValue: 'native' })
  expect(onOpenChange).not.toHaveBeenCalled()
})

it('keeps Drawer onClose as a request callback and blocks Escape through noDismiss', async () => {
  const onClose = vi.fn()
  const afterClose = vi.fn()
  const { container, render } = mount()
  await render(<Drawer open noDismiss onClose={onClose} onAfterClose={afterClose} />)
  const dialog = container.querySelector('dialog')!
  const cancel = new Event('cancel', { cancelable: true })
  await act(() => { dialog.dispatchEvent(cancel) })
  expect(cancel.defaultPrevented).toBe(true)
  expect(onClose).not.toHaveBeenCalled()
  await act(() => dialog.querySelector('button')!.click())
  expect(onClose).toHaveBeenCalledExactlyOnceWith()
  expect(afterClose).not.toHaveBeenCalled()
  expect(dialog.open).toBe(true)
})

it('hydrates and replays Strict Mode dialog effects without duplicate close handlers', async () => {
  const onOpenChange = vi.fn()
  const onClose = vi.fn()
  const onRecoverableError = vi.fn()
  const tree = (
    <StrictMode>
      <Modal defaultOpen onOpenChange={onOpenChange} onClose={onClose}>
        <ModalHeader>Hydrated dialog</ModalHeader>
        <ModalBody><button type="button" data-dialog-close="done">Done</button></ModalBody>
      </Modal>
    </StrictMode>
  )
  const container = createContainer()
  container.innerHTML = renderToString(tree)
  const dialog = container.querySelector('dialog')!
  expect(dialog.open).toBe(false)
  await act(() => { roots.push(hydrateRoot(container, tree, { onRecoverableError })) })
  expect(onRecoverableError).not.toHaveBeenCalled()
  expect(container.querySelector('dialog')).toBe(dialog)
  expect(dialog.open).toBe(true)
  expect(showModal).toHaveBeenCalledTimes(2)
  expect(close).toHaveBeenCalledTimes(1)

  await act(() => dialog.querySelector<HTMLButtonElement>('[data-dialog-close="done"]')!.click())
  expect(onOpenChange).toHaveBeenCalledExactlyOnceWith(false, { reason: 'action', returnValue: 'done' })
  expect(onClose).toHaveBeenCalledExactlyOnceWith({ reason: 'action', returnValue: 'done' })
  expect(dialog.open).toBe(false)
})
