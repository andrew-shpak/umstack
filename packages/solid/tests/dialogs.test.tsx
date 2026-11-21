import { createSignal, flush, Show } from 'solid-js'
import type { JSX } from '@solidjs/web'
import { render } from '@solidjs/web'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { AlertDialog, AlertDialogBody, AlertDialogHeading } from '../src/alert-dialog.js'
import { Drawer, DrawerBody, DrawerHeader } from '../src/drawer.js'
import { Modal, ModalBody, ModalHeader } from '../src/modal.js'

const disposers: (() => void)[] = []

afterEach(() => {
  for (const dispose of disposers.splice(0)) dispose()
  document.body.replaceChildren()
})

function renderDialog(content: (ref: (dialog: HTMLDialogElement) => void) => JSX.Element) {
  const host = document.createElement('div')
  document.body.append(host)
  let dialog!: HTMLDialogElement
  const destroy = render(() => content((element) => {
    dialog = element
    // jsdom exposes the element but omits the top-layer methods and native close event.
    dialog.showModal = () => { dialog.open = true }
    dialog.close = (value = dialog.returnValue) => {
      dialog.returnValue = value
      dialog.open = false
      queueMicrotask(() => dialog.dispatchEvent(new Event('close')))
    }
    dialog.getBoundingClientRect = () => new DOMRect(100, 100, 300, 200)
  }), host)
  disposers.push(destroy)
  return dialog
}

function backdropClick(dialog: HTMLDialogElement, point: number) {
  const coordinates = { bubbles: true, clientX: point, clientY: point }
  dialog.dispatchEvent(new MouseEvent('pointerdown', coordinates))
  dialog.dispatchEvent(new MouseEvent('click', coordinates))
}

describe.each([
  { name: 'Modal', Dialog: Modal, Heading: ModalHeader, Body: ModalBody },
  { name: 'Drawer', Dialog: Drawer, Heading: DrawerHeader, Body: DrawerBody },
  { name: 'AlertDialog', Dialog: AlertDialog, Heading: AlertDialogHeading, Body: AlertDialogBody },
])('$name', ({ Dialog, Heading, Body }) => {
  it('retains the owner state and consumes the current callback and native form action', async () => {
    const [open, setOpen] = createSignal(true)
    const original = vi.fn()
    const [callback, setCallback] = createSignal(() => original)
    const dialog = renderDialog(ref => (
      <Dialog ref={ref} open={open()} onOpenChange={callback()}>
        <Heading id="heading">Review changes</Heading>
        <Body>
          <form method="dialog">
            <input name="comment" />
            <button type="submit" value="saved">Save</button>
          </form>
        </Body>
      </Dialog>
    ))
    const form = dialog.querySelector('form')!
    const submitter = form.querySelector('button')!
    const input = form.querySelector('input')!
    input.value = 'Existing edit'

    expect(dialog.open).toBe(true)
    expect(dialog.getAttribute('aria-labelledby')).toBe('heading')
    expect(dialog.getAttribute('aria-describedby')).toBe(form.parentElement!.id)

    backdropClick(dialog, 105)
    expect(original).not.toHaveBeenCalled()
    backdropClick(dialog, 50)
    expect(original).toHaveBeenCalledExactlyOnceWith(false, { reason: 'backdrop', returnValue: '' })
    expect(dialog.open).toBe(true)

    const accept = vi.fn(() => setOpen(false))
    setCallback(() => accept)
    flush()
    const submit = new SubmitEvent('submit', { bubbles: true, cancelable: true, submitter })
    form.dispatchEvent(submit)
    flush()
    expect(submit.defaultPrevented).toBe(true)
    expect(accept).toHaveBeenCalledExactlyOnceWith(false, { reason: 'action', returnValue: 'saved' })
    expect(dialog.open).toBe(false)
    expect(dialog.returnValue).toBe('saved')
    await Promise.resolve()
    expect(accept).toHaveBeenCalledTimes(1)

    setOpen(true)
    flush()
    expect(dialog.querySelector('input')).toBe(input)
    expect(input.value).toBe('Existing edit')
  })
})

it('updates accessible associations and dismissal settings without remounting the dialog', async () => {
  const [showHeading, setShowHeading] = createSignal(false)
  const [noDismiss, setNoDismiss] = createSignal(true)
  const request = vi.fn()
  const dialog = renderDialog(ref => (
    <Drawer ref={ref} open noDismiss={noDismiss()} onOpenChange={request}>
      <Show when={showHeading()}><DrawerHeader>New heading</DrawerHeader></Show>
    </Drawer>
  ))

  expect(dialog.hasAttribute('aria-labelledby')).toBe(false)
  setShowHeading(true)
  flush()
  await Promise.resolve()
  expect(dialog.getAttribute('aria-labelledby')).toBe(dialog.querySelector('header')!.id)
  dialog.dispatchEvent(new Event('cancel', { cancelable: true }))
  expect(request).not.toHaveBeenCalled()

  setNoDismiss(false)
  flush()
  dialog.dispatchEvent(new Event('cancel', { cancelable: true }))
  expect(request).toHaveBeenCalledExactlyOnceWith(false, { reason: 'escape', returnValue: '' })
  expect(dialog.open).toBe(true)
})

it('reopens a declined native close and suppresses a queued reopen after disposal', async () => {
  const request = vi.fn()
  const dialog = renderDialog(ref => <Modal ref={ref} open onOpenChange={request} />)

  dialog.close('native-result')
  await Promise.resolve()
  await Promise.resolve()
  expect(request).toHaveBeenCalledExactlyOnceWith(false, { reason: 'native', returnValue: 'native-result' })
  expect(dialog.open).toBe(true)

  dialog.close('close-before-dispose')
  await Promise.resolve()
  disposers.pop()!()
  await Promise.resolve()
  expect(dialog.open).toBe(false)
  dialog.dispatchEvent(new Event('cancel', { cancelable: true }))
  expect(request).toHaveBeenCalledTimes(2)
})
