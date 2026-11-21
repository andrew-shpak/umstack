import { createApp, h, nextTick, reactive } from 'vue'
import type { Component } from 'vue'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { Modal, ModalBody, ModalHeader } from '../src/modal'
import { Drawer, DrawerBody, DrawerHeader } from '../src/drawer'
import { AlertDialog, AlertDialogBody, AlertDialogHeading } from '../src/alert-dialog'

const prototype = HTMLDialogElement.prototype
const originalShowModal = Object.getOwnPropertyDescriptor(prototype, 'showModal')
const originalClose = Object.getOwnPropertyDescriptor(prototype, 'close')
const disposals = new Set<() => void>()

beforeEach(() => {
  Object.defineProperty(prototype, 'showModal', {
    configurable: true,
    value(this: HTMLDialogElement) { this.open = true },
  })
  Object.defineProperty(prototype, 'close', {
    configurable: true,
    value(this: HTMLDialogElement, returnValue = this.returnValue) {
      this.open = false
      this.returnValue = returnValue
      queueMicrotask(() => this.dispatchEvent(new Event('close')))
    },
  })
})

afterEach(() => {
  for (const dispose of disposals) dispose()
  if (originalShowModal) Object.defineProperty(prototype, 'showModal', originalShowModal)
  else Reflect.deleteProperty(prototype, 'showModal')
  if (originalClose) Object.defineProperty(prototype, 'close', originalClose)
  else Reflect.deleteProperty(prototype, 'close')
})

const variants = [
  { kind: 'modal', Dialog: Modal, Heading: ModalHeader, Body: ModalBody },
  { kind: 'drawer', Dialog: Drawer, Heading: DrawerHeader, Body: DrawerBody },
  { kind: 'alert-dialog', Dialog: AlertDialog, Heading: AlertDialogHeading, Body: AlertDialogBody },
] as const

async function flush() {
  await nextTick()
  await Promise.resolve()
  await nextTick()
}

async function mount({ Dialog, Heading, Body }: typeof variants[number], controlled = true) {
  const container = document.createElement('div')
  document.body.append(container)
  const state = reactive({
    open: true,
    accept: false,
    headingId: 'confirmation-title',
    label: undefined as string | undefined,
    noDismiss: false,
    noKeyboardDismiss: false,
  })
  const onRequestClose = vi.fn((open: boolean) => {
    if (state.accept) state.open = open
  })
  const onClose = vi.fn<(event: Event) => void>()
  const app = createApp({
    render: () => h(Dialog as Component, {
      open: state.open,
      ...(controlled ? { 'onUpdate:open': onRequestClose } : {}),
      'aria-label': state.label,
      initialFocus: '#approve',
      noDismiss: state.noDismiss,
      noKeyboardDismiss: state.noKeyboardDismiss,
      onClose,
    }, {
      default: () => [
        h(Heading, { id: state.headingId }, () => 'Confirm changes'),
        h(Body, {}, () => h('form', { method: 'dialog' }, [
          h('input', { name: 'comment', required: true }),
          h('button', { id: 'approve', value: 'approved' }, 'Approve'),
        ])),
      ],
    }),
  })
  const dispose = () => {
    disposals.delete(dispose)
    app.unmount()
    container.remove()
  }
  disposals.add(dispose)
  app.mount(container)
  await flush()
  return { dialog: container.querySelector('dialog')!, state, onRequestClose, onClose, dispose }
}

function cancel(dialog: HTMLDialogElement) {
  const event = new Event('cancel', { cancelable: true })
  dialog.dispatchEvent(event)
  expect(event.defaultPrevented).toBe(true)
}

describe.each(variants)('Vue $kind dialog', (variant) => {
  it('keeps the dialog open when the bound owner rejects Escape and closes after acceptance', async () => {
    const { dialog, state, onRequestClose, onClose } = await mount(variant)
    cancel(dialog)
    await flush()
    expect(onRequestClose).toHaveBeenCalledExactlyOnceWith(false)
    expect(dialog.open).toBe(true)
    expect(onClose).not.toHaveBeenCalled()

    state.accept = true
    cancel(dialog)
    await flush()
    expect(dialog.open).toBe(false)
    expect(onRequestClose).toHaveBeenCalledTimes(2)
    expect(onClose).toHaveBeenCalledExactlyOnceWith(expect.any(Event))
  })

  it('reopens after a rejected native close and honors a later accepted native close', async () => {
    const { dialog, state, onRequestClose, onClose } = await mount(variant)
    const reportedValues: string[] = []
    onClose.mockImplementation(event => {
      expect(event.currentTarget).toBe(dialog)
      reportedValues.push(dialog.returnValue)
    })
    dialog.close('rejected')
    await flush()
    expect(dialog.open).toBe(true)
    expect(dialog.returnValue).toBe('')
    expect(onRequestClose).toHaveBeenCalledExactlyOnceWith(false)
    expect(reportedValues).toEqual(['rejected'])

    state.accept = true
    dialog.close('accepted')
    await flush()
    expect(state.open).toBe(false)
    expect(dialog.open).toBe(false)
    expect(dialog.returnValue).toBe('accepted')
    expect(onRequestClose).toHaveBeenCalledTimes(2)
    expect(reportedValues).toEqual(['rejected', 'accepted'])
  })

  it('allows a native close listener to accept closure during the same Vue update', async () => {
    const { dialog, state, onRequestClose, onClose } = await mount(variant)
    onClose.mockImplementation(() => { state.open = false })
    dialog.close('accepted')
    await flush()
    expect(dialog.open).toBe(false)
    expect(dialog.returnValue).toBe('accepted')
    expect(onRequestClose).toHaveBeenCalledExactlyOnceWith(false)
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('synchronizes a native dialog form action with a locally owned model', async () => {
    const { dialog, onClose } = await mount(variant, false)
    const submitter = dialog.querySelector<HTMLButtonElement>('#approve')!
    const event = new SubmitEvent('submit', { bubbles: true, cancelable: true, submitter })
    submitter.form!.dispatchEvent(event)
    await flush()
    expect(event.defaultPrevented).toBe(true)
    expect(dialog.open).toBe(false)
    expect(dialog.returnValue).toBe('approved')
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('does not reuse a rejected action value for a later programmatic close', async () => {
    const { dialog, state, onRequestClose } = await mount(variant)
    const submitter = dialog.querySelector<HTMLButtonElement>('#approve')!
    submitter.form!.dispatchEvent(new SubmitEvent('submit', {
      bubbles: true,
      cancelable: true,
      submitter,
    }))
    await flush()
    expect(dialog.open).toBe(true)
    expect(onRequestClose).toHaveBeenCalledExactlyOnceWith(false)

    state.open = false
    await flush()
    expect(dialog.open).toBe(false)
    expect(dialog.returnValue).toBe('')
    expect(onRequestClose).toHaveBeenCalledTimes(1)
  })

  it('preserves labels, tracks changed slot IDs, and focuses the initial control', async () => {
    const { dialog, state } = await mount(variant)
    const body = dialog.querySelector(`.${variant.kind}-body`)!
    expect(dialog.getAttribute('aria-modal')).toBe('true')
    expect(dialog.getAttribute('aria-labelledby')).toBe('confirmation-title')
    expect(body.id).not.toBe('')
    expect(dialog.getAttribute('aria-describedby')).toBe(body.id)
    expect(document.activeElement).toBe(dialog.querySelector('#approve'))

    state.headingId = 'updated-title'
    await flush()
    expect(dialog.getAttribute('aria-labelledby')).toBe('updated-title')
    state.label = 'Custom confirmation'
    await flush()
    expect(dialog.getAttribute('aria-label')).toBe('Custom confirmation')
    expect(dialog.hasAttribute('aria-labelledby')).toBe(false)
    state.label = undefined
    await flush()
    expect(dialog.getAttribute('aria-labelledby')).toBe('updated-title')
  })

  it('preserves the existing adapter-specific dismissal flags', async () => {
    const { dialog, state, onRequestClose } = await mount(variant)
    state.noDismiss = true
    await flush()
    cancel(dialog)
    expect(onRequestClose).toHaveBeenCalledTimes(variant.kind === 'alert-dialog' ? 1 : 0)

    state.noKeyboardDismiss = true
    await flush()
    onRequestClose.mockClear()
    cancel(dialog)
    expect(onRequestClose).not.toHaveBeenCalled()
    expect(dialog.open).toBe(true)
  })

  it('closes and removes the native listener when unmounted', async () => {
    const { dialog, dispose, onRequestClose, onClose } = await mount(variant)
    dispose()
    await flush()
    expect(dialog.isConnected).toBe(false)
    expect(dialog.open).toBe(false)
    expect(onRequestClose).not.toHaveBeenCalled()
    expect(onClose).not.toHaveBeenCalled()
  })
})
