import { afterEach, expect, it, vi } from 'vitest'
import { DialogController, type DialogOptions } from '../dialog'

const connections: AbortController[] = []
afterEach(() => {
  for (const connection of connections.splice(0)) connection.abort()
  document.body.replaceChildren()
})

function mount(beforeConnect?: (dialog: HTMLDialogElement) => void) {
  const dialog = document.createElement('dialog')
  document.body.append(dialog)
  dialog.showModal = () => { dialog.open = true }
  dialog.close = (value = '') => {
    dialog.returnValue = value
    dialog.open = false
  }
  const abort = new AbortController()
  connections.push(abort)
  const controller = new DialogController(dialog, 'lifecycle-test')
  beforeConnect?.(dialog)
  controller.connect(abort.signal)
  return { controller, dialog }
}

it('reports a queued native close before reopening after an owner update', () => {
  const { controller, dialog } = mount()
  const onClose = vi.fn()
  const onRequestClose = vi.fn(() => controller.update(options))
  const options: DialogOptions = { open: true, onClose, onRequestClose }

  controller.update(options)
  dialog.close('saved')
  controller.update(options)
  expect(dialog.open).toBe(false)

  dialog.dispatchEvent(new Event('close'))
  expect(onRequestClose).toHaveBeenCalledExactlyOnceWith('native', 'saved')
  expect(onClose).toHaveBeenCalledExactlyOnceWith('native', 'saved')
  expect(dialog.open).toBe(true)
  expect(dialog.returnValue).toBe('')
})

it('honors a consumer that prevented native cancellation', () => {
  const { controller, dialog } = mount(node => {
    node.addEventListener('cancel', event => event.preventDefault(), { once: true })
  })
  const onRequestClose = vi.fn()
  controller.update({ open: true, onRequestClose })

  expect(dialog.dispatchEvent(new Event('cancel', { cancelable: true }))).toBe(false)
  expect(onRequestClose).not.toHaveBeenCalled()
  expect(dialog.dispatchEvent(new Event('cancel', { cancelable: true }))).toBe(false)
  expect(onRequestClose).toHaveBeenCalledExactlyOnceWith('escape', '')
})
