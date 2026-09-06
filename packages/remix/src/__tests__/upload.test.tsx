import { createRoot } from '@remix-run/component'
import type { RemixNode } from '@remix-run/component'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { Upload } from '../upload.js'

let root: ReturnType<typeof createRoot>
beforeEach(() => vi.stubGlobal('DataTransfer', class {
  files: File[] = []
  items = { add: (file: File) => this.files.push(file) }
}))
afterEach(() => { root?.dispose(); document.body.replaceChildren(); vi.unstubAllGlobals() })
function mount(node: RemixNode) {
  const container = document.createElement('div')
  document.body.append(container)
  root = createRoot(container)
  root.render(node)
  root.flush()
  return container
}
function picker(input: HTMLInputElement) {
  let selected: File[] = []
  Object.defineProperty(input, 'files', { get: () => selected, set: files => { selected = [...files] } })
  Object.defineProperty(input, 'value', { get: () => '', set: () => { selected = [] } })
  return (...files: File[]) => { selected = files; input.dispatchEvent(new Event('change')); root.flush() }
}

it('renders selected files without replacing the input and uses current callbacks and constraints', () => {
  const first = vi.fn()
  const change = vi.fn()
  const rejected = vi.fn()
  const container = mount(<Upload label="Attachments" accept=".txt" multiple maxFiles={2} onFilesChange={first} />)
  const input = container.querySelector('input')!
  const select = picker(input)
  const one = new File(['one'], 'one.txt')
  select(one)
  expect(first).toHaveBeenCalledWith([one])
  expect(container.querySelector('input')).toBe(input)
  root.render(<Upload label="Attachments" accept=".txt" multiple maxFiles={1} onFilesChange={change} onFilesRejected={rejected} />)
  root.flush()
  const extra = new File(['two'], 'two.txt')
  select(extra)
  expect(rejected).toHaveBeenCalledWith([{ file: extra, reason: 'count' }])
  expect(change).not.toHaveBeenCalled()
  expect(input.validationMessage).toContain('too many files')
  expect(container.querySelector('.upload-file-name')!.textContent).toBe('one.txt')
  container.querySelector<HTMLButtonElement>('[aria-label="Remove one.txt"]')!.click()
  root.flush()
  expect(change).toHaveBeenCalledWith([])
  expect(container.querySelector('.upload-file-list')).toBeNull()
  expect(input.validationMessage).toBe('')
  expect(document.activeElement).toBe(input)
})

it('resets selection without a user change event and exposes field labels and errors', async () => {
  const change = vi.fn()
  const container = mount(<form><Upload name="files" label="Files" description="Select a document" onFilesChange={change} /></form>)
  const input = container.querySelector('input')!
  picker(input)(new File(['x'], 'file.txt'))
  expect(container.querySelector('label')!.htmlFor).toBe(input.id)
  expect(input.getAttribute('aria-describedby')).toContain(container.querySelector('.upload-description')!.id)
  container.querySelector('form')!.reset()
  await Promise.resolve()
  root.flush()
  expect(container.querySelector('.upload-file-list')).toBeNull()
  expect(Array.from(input.files!)).toEqual([])
  expect(change).toHaveBeenCalledOnce()
  root.render(<form><Upload name="files" label="Files" errorMessage="Server rejected the file" disabled /></form>)
  root.flush()
  expect(input.disabled).toBe(true)
  expect(input.getAttribute('aria-invalid')).toBe('true')
  expect(input.validity.customError).toBe(true)
})
