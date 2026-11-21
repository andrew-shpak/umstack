import { flushSync, mount, unmount } from 'svelte'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import DialogHarness from './DialogHarness.svelte'

const variants = ['modal', 'drawer', 'alert-dialog'] as const
type Kind = typeof variants[number]

let dispose: (() => Promise<void>) | undefined

beforeEach(() => {
  // jsdom models the open attribute, while browser tests cover the top layer and native validation.
  Object.defineProperties(HTMLDialogElement.prototype, {
    showModal: {
      configurable: true,
      value(this: HTMLDialogElement) {
        this.open = true
      },
    },
    close: {
      configurable: true,
      value(this: HTMLDialogElement, value?: string) {
        if (!this.open) return
        if (value !== undefined) this.returnValue = value
        this.open = false
        queueMicrotask(() => this.dispatchEvent(new Event('close')))
      },
    },
  })
})

afterEach(async () => {
  await dispose?.()
  dispose = undefined
  document.body.replaceChildren()
  Reflect.deleteProperty(HTMLDialogElement.prototype, 'showModal')
  Reflect.deleteProperty(HTMLDialogElement.prototype, 'close')
})

function openDialog(kind: Kind) {
  const onOpenChange = vi.fn()
  const onClose = vi.fn()
  const app = mount(DialogHarness, {
    target: document.body,
    props: { kind, onOpenChange, onClose },
  })
  dispose = () => unmount(app)
  const trigger = document.querySelector<HTMLButtonElement>('button')!
  const dialog = document.querySelector('dialog')!
  const state = document.querySelector('output')!
  const cancel = dialog.querySelector<HTMLButtonElement>('[data-dialog-close="cancel"]')!
  const opener = () => {
    trigger.focus()
    flushSync(() => trigger.click())
  }
  opener()
  return { app, dialog, onClose, onOpenChange, opener, state, trigger, cancel }
}

describe.each(variants)('%s dialog lifecycle', kind => {
  it('tracks labels, retains the dialog and restores focus after exactly one close request', async () => {
    const { app, cancel, dialog, onOpenChange, state, trigger } = openDialog(kind)
    const heading = document.getElementById(dialog.getAttribute('aria-labelledby')!)
    expect(heading?.textContent).toBe('Review draft')
    const body = document.getElementById(dialog.getAttribute('aria-describedby')!)
    expect(body?.textContent).toContain('Comment')
    expect(dialog.open).toBe(true)
    expect(document.activeElement).toBe(cancel)

    flushSync(() => app.setLabel('Explicit name'))
    expect(dialog.getAttribute('aria-label')).toBe('Explicit name')
    expect(dialog.hasAttribute('aria-labelledby')).toBe(false)
    flushSync(() => app.setLabel())
    expect(dialog.getAttribute('aria-labelledby')).toBe(heading?.id)
    expect(document.activeElement).toBe(cancel)
    expect(document.querySelector('dialog')).toBe(dialog)

    flushSync(() => cancel.click())
    await Promise.resolve()
    expect(state.textContent).toBe('closed')
    expect(dialog.open).toBe(false)
    expect(document.activeElement).toBe(trigger)
    expect(onOpenChange).toHaveBeenCalledExactlyOnceWith(false, { reason: 'action', returnValue: 'cancel' })
  })

  it('synchronizes native closes and suppresses notifications when the bound state changes directly', async () => {
    const { app, dialog, onClose, onOpenChange, opener, state } = openDialog(kind)
    flushSync(() => app.setOpen(false))
    await Promise.resolve()
    expect(dialog.open).toBe(false)
    expect(onOpenChange).not.toHaveBeenCalled()
    expect(onClose).not.toHaveBeenCalled()

    opener()
    dialog.close('external')
    await Promise.resolve()
    flushSync()
    expect(state.textContent).toBe('closed')
    expect(onOpenChange).toHaveBeenCalledExactlyOnceWith(false, { reason: 'native', returnValue: 'external' })
    if (kind === 'drawer') {
      expect(onClose).toHaveBeenCalledExactlyOnceWith({ reason: 'native', returnValue: 'external' })
    }

    opener()
    expect(dialog.open).toBe(true)
    expect(dialog.returnValue).toBe('')
  })

  it('keeps explicit form actions available alongside the dismissal policies', () => {
    const { app, dialog, onOpenChange, state } = openDialog(kind)
    flushSync(() => app.disableDismiss())
    const escape = new Event('cancel', { cancelable: true })
    flushSync(() => dialog.dispatchEvent(escape))
    expect(escape.defaultPrevented).toBe(true)
    expect(onOpenChange).not.toHaveBeenCalled()

    const form = dialog.querySelector('form')!
    const submitter = form.querySelector<HTMLButtonElement>('button[type="submit"]')!
    const submit = new SubmitEvent('submit', { bubbles: true, cancelable: true, submitter })
    flushSync(() => form.dispatchEvent(submit))
    expect(submit.defaultPrevented).toBe(true)
    expect(state.textContent).toBe('closed')
    expect(onOpenChange).toHaveBeenCalledExactlyOnceWith(false, { reason: 'action', returnValue: 'saved' })
  })

  it('releases native listeners and closes the dialog on unmount', async () => {
    const { dialog, onClose, onOpenChange } = openDialog(kind)
    await dispose?.()
    dispose = undefined
    expect(dialog.isConnected).toBe(false)
    expect(dialog.open).toBe(false)

    const escaped = new Event('cancel', { cancelable: true })
    dialog.dispatchEvent(escaped)
    expect(escaped.defaultPrevented).toBe(false)
    expect(onOpenChange).not.toHaveBeenCalled()
    expect(onClose).not.toHaveBeenCalled()
  })
})
