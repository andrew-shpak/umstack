import { StrictMode, act } from 'react'
import { flushSync } from 'react-dom'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { Upload, type UploadProps } from '../src/upload.js'

let cleanup = () => {}
// jsdom has no DataTransfer; the component only needs an assignable file list.
beforeEach(() => vi.stubGlobal('DataTransfer', class {
  files: File[] = []
  items = { add: (file: File) => this.files.push(file) }
}))
afterEach(() => { cleanup(); vi.unstubAllGlobals(); document.body.replaceChildren() })

function mount(props: UploadProps) {
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  const draw = (next: UploadProps) => flushSync(() => root.render(<StrictMode><Upload label="Files" {...next} /></StrictMode>))
  draw(props)
  cleanup = () => flushSync(() => root.unmount())
  const input = container.querySelector<HTMLInputElement>('input[type="file"]')!
  let selected: File[] = []
  Object.defineProperty(input, 'files', { get: () => selected, set: files => { selected = [...files] } })
  const dropzone = container.querySelector<HTMLElement>('.upload-dropzone')!
  const drag = (type: string, files: File[]) => {
    const event = new Event(type, { bubbles: true, cancelable: true })
    Object.defineProperty(event, 'dataTransfer', { value: { files, items: files } })
    flushSync(() => dropzone.dispatchEvent(event))
  }
  return {
    container, input, dropzone, drag, redraw: draw,
    names: () => [...container.querySelectorAll('.upload-file-name')].map(node => node.textContent),
    selected: () => selected,
  }
}

const file = (name: string, type = '', size?: number) => {
  const value = new File(['x'], name, { type })
  if (size !== undefined) Object.defineProperty(value, 'size', { value: size })
  return value
}

it('applies accept to dropped files', () => {
  const change = vi.fn()
  const view = mount({ accept: '.txt', multiple: true, onFilesChange: change })
  const notes = file('notes.txt', 'text/plain')
  view.drag('drop', [notes, file('photo.png', 'image/png')])
  expect(view.names()).toEqual(['notes.txt'])
  expect(view.selected()).toEqual([notes])
  expect(change.mock.calls).toEqual([[[notes]]])
})

it('keeps the current single file when a replacement is rejected', () => {
  const change = vi.fn()
  const view = mount({ maxSize: 10, onFilesChange: change })
  view.drag('drop', [file('small.txt')])
  view.drag('drop', [file('large.txt', '', 50)])
  expect(view.names()).toEqual(['small.txt'])
  expect(change).toHaveBeenCalledOnce()
})

it('names each remove button after its file and hides decorative icons', () => {
  const view = mount({ multiple: true })
  view.drag('drop', [file('a.txt'), file('b.txt')])
  const buttons = [...view.container.querySelectorAll<HTMLButtonElement>('.upload-file-remove')]
  expect(buttons.map(button => button.getAttribute('aria-label'))).toEqual(['Remove a.txt', 'Remove b.txt'])
  for (const svg of view.container.querySelectorAll('svg')) expect(svg.getAttribute('aria-hidden')).toBe('true')
  flushSync(() => buttons[0]!.click())
  expect(view.names()).toEqual(['b.txt'])
})

it('formats terabyte sizes with the shared unit table', () => {
  const view = mount({ maxSize: 2 * 1024 ** 4 })
  expect(view.container.textContent).toContain('Max size: 2 TB')
  view.drag('drop', [file('archive.tar', '', 1024 ** 2 - 1)])
  expect(view.container.querySelector('.upload-file-size')!.textContent).toBe('1 MB')
})

it('does not show a drag state while disabled', async () => {
  ;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true
  const enter = async (view: ReturnType<typeof mount>) => {
    const event = new Event('dragenter', { bubbles: true, cancelable: true })
    Object.defineProperty(event, 'dataTransfer', { value: { files: [file('a.txt')], items: [file('a.txt')] } })
    // dragenter is a continuous-priority event: flushSync does not flush its update, act does.
    await act(async () => { view.dropzone.dispatchEvent(event) })
  }
  const enabled = mount({})
  await enter(enabled)
  expect(enabled.dropzone.getAttribute('data-dragging')).toBe('true')
  cleanup()
  const disabled = mount({ disabled: true })
  await enter(disabled)
  expect(disabled.dropzone.hasAttribute('data-dragging')).toBe(false)
  ;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = false
})

it('drops the listed files when the form is reset', async () => {
  const change = vi.fn()
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  flushSync(() => root.render(<StrictMode><form><Upload label="Files" required onFilesChange={change} /></form></StrictMode>))
  cleanup = () => flushSync(() => root.unmount())
  const input = container.querySelector<HTMLInputElement>('input[type="file"]')!
  Object.defineProperty(input, 'files', { value: [], writable: true })
  const drop = new Event('drop', { bubbles: true, cancelable: true })
  Object.defineProperty(drop, 'dataTransfer', { value: { files: [file('a.txt')] } })
  flushSync(() => input.dispatchEvent(drop))
  expect([container.querySelectorAll('.upload-file-item').length, input.required]).toEqual([1, false])
  container.querySelector('form')!.reset()
  await vi.waitFor(() => expect(container.querySelectorAll('.upload-file-item')).toHaveLength(0))
  // The emptied required field is checked again before the next submit.
  expect(input.required).toBe(true)
  expect(change).toHaveBeenCalledOnce()
})
