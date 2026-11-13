import { createRoot } from '@remix-run/component'
import type { RemixNode } from '@remix-run/component'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { Upload } from '../upload.js'

let root: ReturnType<typeof createRoot>

beforeEach(() => vi.stubGlobal('DataTransfer', class {
  files: File[] = []
  items = { add: (file: File) => this.files.push(file) }
}))

afterEach(() => {
  root?.dispose()
  document.body.replaceChildren()
  vi.unstubAllGlobals()
})

function mount(node: RemixNode) {
  const container = document.createElement('div')
  document.body.append(container)
  root = createRoot(container)
  root.render(node)
  root.flush()
  return container
}

// jsdom has no native file picker or writable DataTransfer-backed FileList.
function picker(input: HTMLInputElement) {
  let selected: File[] = []
  Object.defineProperty(input, 'files', { get: () => selected, set: files => { selected = [...files] } })
  Object.defineProperty(input, 'value', { get: () => '', set: () => { selected = [] } })
  return (...files: File[]) => {
    selected = files
    input.dispatchEvent(new Event('change', { bubbles: true }))
    root.flush()
  }
}

function drag(target: Element, type: string, files: File[] = []) {
  const event = new Event(type, { bubbles: true, cancelable: true })
  Object.defineProperty(event, 'dataTransfer', {
    value: { files, items: files.map(file => ({ kind: 'file', type: file.type })) },
  })
  target.dispatchEvent(event)
  root.flush()
  return event
}

const file = (name: string, content = 'text') => new File([content], name, { type: 'text/plain' })
const names = (container: HTMLElement) => [...container.querySelectorAll('.upload-file-name')].map(node => node.textContent)

describe('Upload lifecycle and interaction regressions', () => {
  it('retains the accepted file when a single-file replacement is rejected', () => {
    const change = vi.fn()
    const reject = vi.fn()
    const container = mount(<Upload accept=".txt" onFilesChange={change} onFilesRejected={reject} />)
    const input = container.querySelector('input')!
    const select = picker(input)
    const accepted = file('saved.txt')
    const invalid = file('image.png')
    select(accepted)
    select(invalid)

    expect(Array.from(input.files!)).toEqual([accepted])
    expect(names(container)).toEqual(['saved.txt'])
    expect(change).toHaveBeenCalledExactlyOnceWith([accepted])
    expect(reject).toHaveBeenCalledExactlyOnceWith([{ file: invalid, reason: 'type' }])
    expect(input.validationMessage).toBe('image.png: file type is not allowed.')
    expect(container.querySelector('.upload-error-message')!.getAttribute('hidden')).toBeNull()
    expect(input.getAttribute('aria-describedby')).toContain(container.querySelector('.upload-error-message')!.id)
  })

  it('synchronizes accepted native files before change and rejection callbacks', () => {
    const accepted = file('accepted.txt')
    const wrongType = file('image.png')
    const oversized = file('large.txt', 'too large')
    const overflow = file('extra.txt')
    const calls: string[] = []
    const change = vi.fn((files: File[]) => {
      calls.push('change')
      expect(files).toEqual([accepted])
      expect(Array.from(input.files!)).toEqual([accepted])
    })
    const reject = vi.fn(() => {
      calls.push('reject')
      expect(Array.from(input.files!)).toEqual([accepted])
    })
    const container = mount(<Upload accept=".txt" multiple maxFiles={1} maxSize={4}
      onFilesChange={change} onFilesRejected={reject} />)
    const input = container.querySelector('input')!
    picker(input)(accepted, wrongType, oversized, overflow)

    expect(calls).toEqual(['change', 'reject'])
    expect(reject).toHaveBeenCalledExactlyOnceWith([
      { file: wrongType, reason: 'type' },
      { file: oversized, reason: 'size' },
      { file: overflow, reason: 'count' },
    ])
    expect(names(container)).toEqual(['accepted.txt'])
  })

  it('clears an empty picker selection once and removes stale rejection feedback', () => {
    const change = vi.fn()
    const container = mount(<Upload accept=".txt" onFilesChange={change} />)
    const input = container.querySelector('input')!
    const select = picker(input)
    const accepted = file('saved.txt')
    select(accepted)
    select(file('invalid.png'))
    expect(input.validity.customError).toBe(true)
    select()
    select()

    expect(change.mock.calls).toEqual([[[accepted]], [[]]])
    expect(names(container)).toEqual([])
    expect(input.validationMessage).toBe('')
    expect(input.getAttribute('aria-invalid')).toBe('false')
  })

  it('preserves selection and rejection feedback when form reset is canceled', async () => {
    const change = vi.fn()
    const container = mount(<form><Upload accept=".txt" onFilesChange={change} /></form>)
    const input = container.querySelector('input')!
    const select = picker(input)
    const accepted = file('saved.txt')
    select(accepted)
    select(file('invalid.png'))
    const form = container.querySelector('form')!
    form.addEventListener('reset', event => event.preventDefault(), { once: true })
    form.reset()
    await Promise.resolve()
    root.flush()

    expect(Array.from(input.files!)).toEqual([accepted])
    expect(names(container)).toEqual(['saved.txt'])
    expect(input.validationMessage).toBe('invalid.png: file type is not allowed.')
    expect(change).toHaveBeenCalledExactlyOnceWith([accepted])
  })

  it('shows required validation feedback and clears it on a completed form reset', async () => {
    const change = vi.fn()
    const container = mount(<form><Upload required onFilesChange={change} /></form>)
    const input = container.querySelector('input')!
    expect(input.checkValidity()).toBe(false)
    root.flush()
    expect(input.getAttribute('aria-invalid')).toBe('true')
    expect(container.querySelector('.upload-error-message')!.textContent).toBe('Please select a file.')

    container.querySelector('form')!.reset()
    await Promise.resolve()
    root.flush()
    expect(input.getAttribute('aria-invalid')).toBe('false')
    expect(container.querySelector('.upload-error-message')!.hasAttribute('hidden')).toBe(true)
    expect(change).not.toHaveBeenCalled()
  })

  it('revalidates retained files after constraints change without reporting a user change', () => {
    const change = vi.fn()
    const reject = vi.fn()
    const view = (maxSize: number) => <Upload maxSize={maxSize} onFilesChange={change} onFilesRejected={reject} />
    const container = mount(view(10))
    const input = container.querySelector('input')!
    const accepted = file('saved.txt')
    picker(input)(accepted)
    root.render(view(2))
    root.flush()
    expect(input.validationMessage).toBe('saved.txt: file is too large.')
    expect(names(container)).toEqual(['saved.txt'])
    root.render(view(10))
    root.flush()
    expect(input.validationMessage).toBe('')
    expect(change).toHaveBeenCalledExactlyOnceWith([accepted])
    expect(reject).not.toHaveBeenCalled()
  })

  it('restores local rejection feedback after a server error is removed', () => {
    const container = mount(<Upload accept=".txt" />)
    const input = container.querySelector('input')!
    picker(input)(file('invalid.png'))
    root.render(<Upload accept=".txt" errorMessage="Server rejected the upload" />)
    root.flush()
    expect(input.validationMessage).toBe('Server rejected the upload')
    root.render(<Upload accept=".txt" />)
    root.flush()
    expect(input.validationMessage).toBe('invalid.png: file type is not allowed.')
    expect(container.querySelector('.upload-error-message')!.textContent).toBe(input.validationMessage)
  })

  it('tracks nested drag entries and clears drag feedback after accepting a drop', () => {
    const change = vi.fn()
    const container = mount(<Upload multiple onFilesChange={change} />)
    const input = container.querySelector('input')!
    picker(input)
    const zone = container.querySelector<HTMLElement>('.upload-dropzone')!
    const accepted = file('dropped.txt')
    const bubble = vi.fn()
    container.addEventListener('drop', bubble)

    drag(zone, 'dragenter')
    expect(zone.hasAttribute('data-dragging')).toBe(false)
    expect(drag(zone, 'dragenter', [accepted]).defaultPrevented).toBe(true)
    drag(zone.querySelector('svg')!, 'dragenter', [accepted])
    drag(zone.querySelector('svg')!, 'dragleave', [accepted])
    expect(zone.dataset.dragging).toBe('true')
    expect(drag(zone, 'drop', [accepted]).defaultPrevented).toBe(true)

    expect(zone.hasAttribute('data-dragging')).toBe(false)
    expect(bubble).not.toHaveBeenCalled()
    expect(names(container)).toEqual(['dropped.txt'])
    expect(change).toHaveBeenCalledExactlyOnceWith([accepted])
  })

  it('ignores picker, drop, and removal activation while disabled', () => {
    const change = vi.fn()
    const reject = vi.fn()
    const container = mount(<Upload multiple onFilesChange={change} onFilesRejected={reject} />)
    const input = container.querySelector('input')!
    const accepted = file('saved.txt')
    const select = picker(input)
    select(accepted)
    root.render(<Upload multiple disabled onFilesChange={change} onFilesRejected={reject} />)
    root.flush()
    const zone = container.querySelector<HTMLElement>('.upload-dropzone')!
    select(file('picker.txt'))
    drag(zone, 'dragenter', [file('drop.txt')])
    drag(zone, 'drop', [file('drop.txt')])
    container.querySelector('button')!.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    root.flush()

    expect(zone.hasAttribute('data-dragging')).toBe(false)
    expect(names(container)).toEqual(['saved.txt'])
    expect(change).toHaveBeenCalledExactlyOnceWith([accepted])
    expect(reject).not.toHaveBeenCalled()
  })

  it('moves removal focus to the next file, previous file, then picker without submitting', () => {
    const submit = vi.fn((event: Event) => event.preventDefault())
    const change = vi.fn()
    const container = mount(<form><Upload multiple onFilesChange={change} /></form>)
    const input = container.querySelector('input')!
    const files = [file('first.txt'), file('middle.txt'), file('last.txt')]
    picker(input)(...files)
    container.querySelector('form')!.addEventListener('submit', submit)

    container.querySelector<HTMLButtonElement>('[aria-label="Remove middle.txt"]')!.click()
    root.flush()
    expect(document.activeElement?.getAttribute('aria-label')).toBe('Remove last.txt')
    container.querySelector<HTMLButtonElement>('[aria-label="Remove last.txt"]')!.click()
    root.flush()
    expect(document.activeElement?.getAttribute('aria-label')).toBe('Remove first.txt')
    container.querySelector<HTMLButtonElement>('[aria-label="Remove first.txt"]')!.click()
    root.flush()
    expect(document.activeElement).toBe(input)
    expect(change.mock.calls).toEqual([[files], [[files[0], files[2]]], [[files[0]]], [[]]])
    expect(submit).not.toHaveBeenCalled()
  })

  it('releases picker and drop listeners when disposed with a queued form reset', async () => {
    const change = vi.fn()
    const reject = vi.fn()
    const container = mount(<form><Upload accept=".txt" onFilesChange={change} onFilesRejected={reject} /></form>)
    const input = container.querySelector('input')!
    const select = picker(input)
    const accepted = file('saved.txt')
    select(accepted)
    const zone = container.querySelector<HTMLElement>('.upload-dropzone')!
    container.querySelector('form')!.reset()
    root.dispose()
    await Promise.resolve()

    select(file('ignored.png'))
    expect(drag(zone, 'drop', [file('ignored.txt')]).defaultPrevented).toBe(false)
    expect(change).toHaveBeenCalledExactlyOnceWith([accepted])
    expect(reject).not.toHaveBeenCalled()
  })
})
