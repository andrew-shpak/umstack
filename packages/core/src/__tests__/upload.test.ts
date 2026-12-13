import { afterEach, describe, expect, it, vi } from 'vitest'
import { formatFileSize, selectUploadFiles, syncUploadInput, UploadController, uploadRejectionMessage } from '../upload.js'
import type { UploadOptions } from '../upload.js'

afterEach(() => { document.body.replaceChildren(); vi.unstubAllGlobals() })

const file = (name: string, type = '', size = 1) => new File(['x'.repeat(size)], name, { type })

describe('selectUploadFiles', () => {
  it('replaces a single file and reports excess files without mutating inputs', () => {
    const old = file('old.txt')
    const first = file('first.txt')
    const extra = file('extra.txt')
    const current = Object.freeze([old])
    const incoming = Object.freeze([first, extra])
    expect(selectUploadFiles(current, incoming)).toEqual({ files: [first], rejected: [{ file: extra, reason: 'count' }] })
    expect(current).toEqual([old])
  })

  it('accepts case-insensitive extensions, exact MIME types, and MIME wildcards', () => {
    const files = [file('DOC.PDF'), file('photo.png', 'image/png'), file('notes.txt', 'text/plain')]
    expect(selectUploadFiles([], files, { multiple: true, accept: ' .pdf, IMAGE/*, text/plain ' })).toEqual({ files, rejected: [] })
  })

  it('validates type and size before count, preserving valid current files', () => {
    const old = file('old.png', 'image/png')
    const wrongType = file('image.png.exe', 'application/octet-stream')
    const tooLarge = file('large.png', 'image/png', 3)
    const accepted = file('ok.png', 'image/png', 2)
    const extra = file('extra.png', 'image/png')
    expect(selectUploadFiles([old], [wrongType, tooLarge, accepted, extra], {
      multiple: true, accept: 'image/*', maxSize: 2, maxFiles: 2,
    })).toEqual({ files: [old, accepted], rejected: [
      { file: wrongType, reason: 'type' }, { file: tooLarge, reason: 'size' }, { file: extra, reason: 'count' },
    ] })
  })

  it('keeps the last valid single file after rejection but allows an explicit clear', () => {
    const old = file('old.pdf')
    const invalid = file('bad.exe')
    expect(selectUploadFiles([old], [invalid], { accept: '.pdf' }).files).toEqual([old])
    expect(selectUploadFiles([old], []).files).toEqual([])
  })

  it('honors zero limits and floors a fractional file count', () => {
    const empty = file('empty.txt', '', 0)
    const full = file('full.txt')
    expect(selectUploadFiles([], [empty, full], { multiple: true, maxSize: 0 })).toEqual({
      files: [empty], rejected: [{ file: full, reason: 'size' }],
    })
    expect(selectUploadFiles([], [empty], { maxFiles: 0 }).rejected).toEqual([{ file: empty, reason: 'count' }])
    expect(selectUploadFiles([], [empty, full], { multiple: true, maxFiles: 1.9 }).files).toEqual([empty])
  })
})

it('formats file sizes at unit boundaries and handles invalid values', () => {
  expect([0, -1, NaN, Infinity, 0.5, 1023, 1024, 1536, 1024 ** 5].map(formatFileSize)).toEqual([
    '0 B', '0 B', '0 B', '0 B', '0.5 B', '1023 B', '1 KB', '1.5 KB', '1024 TB',
  ])
})

it('formatFileSize promotes values that round up to the next unit', () => {
  expect([1023.999, 1024 ** 2 - 1, 1024 ** 3 - 1, 1024 ** 4 - 1, 1024 ** 5 - 1].map(formatFileSize)).toEqual([
    '1 KB', '1 MB', '1 GB', '1 TB', '1024 TB',
  ])
})

it('formats rejection messages for each reason and clears empty inputs without DataTransfer', () => {
  expect(uploadRejectionMessage([])).toBe('')
  expect(uploadRejectionMessage([{ file: file('a.exe'), reason: 'type' }, { file: file('b.txt'), reason: 'size' }]))
    .toBe('a.exe: file type is not allowed.')
  expect(uploadRejectionMessage([{ file: file('big.pdf'), reason: 'size' }]))
    .toBe('big.pdf: file is too large.')
  expect(uploadRejectionMessage([{ file: file('extra.png'), reason: 'count' }]))
    .toBe('extra.png: too many files.')

  const input = document.createElement('input')
  input.type = 'file'
  let cleared = false
  Object.defineProperty(input, 'value', { get: () => '', set: value => { cleared = value === '' } })
  syncUploadInput(input, [])
  expect(cleared).toBe(true)
})

function upload() {
  // jsdom has no DataTransfer or selectable native file picker. Browser tests
  // separately prove real FileList assignment, validity, and FormData content.
  vi.stubGlobal('DataTransfer', class {
    files: File[] = []
    items = { add: (file: File) => this.files.push(file) }
  })
  const form = document.createElement('form')
  const dropzone = document.createElement('div')
  const input = document.createElement('input')
  input.type = 'file'
  let selected: File[] = []
  Object.defineProperty(input, 'files', { get: () => selected, set: files => { selected = [...files] } })
  Object.defineProperty(input, 'value', { get: () => '', set: () => { selected = [] } })
  dropzone.append(input)
  form.append(dropzone)
  document.body.append(form)
  const options: UploadOptions = { multiple: true, accept: '.txt', maxFiles: 2 }
  const onChange = vi.fn()
  const onReject = vi.fn()
  const controller = new UploadController(input, { getOptions: () => options, onUpdate: vi.fn(), onChange, onReject })
  controller.connect(dropzone)
  const select = (...files: File[]) => { selected = files; input.dispatchEvent(new Event('change')) }
  return { form, dropzone, input, controller, options, onChange, onReject, select }
}

describe('UploadController', () => {
  it('keeps native input and selected files synchronized through add, rejection, removal, and clear', () => {
    const u = upload()
    const first = file('one.txt')
    const second = file('two.txt')
    const invalid = file('bad.exe')
    u.select(first)
    u.select(second, invalid)
    expect(u.controller.files).toEqual([first, second])
    expect(Array.from(u.input.files!)).toEqual([first, second])
    expect(u.onChange).toHaveBeenCalledTimes(2)
    expect(u.onReject).toHaveBeenCalledWith([{ file: invalid, reason: 'type' }])
    expect(u.controller.errorMessage).toContain('file type')
    u.controller.removeFile(0)
    expect(Array.from(u.input.files!)).toEqual([second])
    expect(u.controller.errorMessage).toBe('')
    u.select()
    expect(u.controller.files).toEqual([])
    expect(Array.from(u.input.files!)).toEqual([])
    u.controller.disconnect()
  })

  it('revalidates changed constraints and ignores changes and drops while disabled', () => {
    const u = upload()
    const first = file('one.txt')
    u.select(first)
    u.options.maxSize = 0
    expect(u.controller.errorMessage).toContain('too large')
    u.options.maxSize = 10
    expect(u.controller.errorMessage).toBe('')
    u.input.disabled = true
    const drop = new Event('drop', { cancelable: true })
    Object.defineProperty(drop, 'dataTransfer', { value: { files: [file('two.txt')], items: [{}] } })
    u.dropzone.dispatchEvent(drop)
    u.controller.removeFile(0)
    expect(drop.defaultPrevented).toBe(true)
    expect(u.controller.files).toEqual([first])
    expect(u.onChange).toHaveBeenCalledOnce()
    u.controller.disconnect()
  })

  it('respects canceled resets, resets without a change notification, and reconnects without duplicate listeners', async () => {
    const u = upload()
    u.select(file('one.txt'))
    const cancel = (event: Event) => event.preventDefault()
    u.form.addEventListener('reset', cancel)
    u.form.reset()
    await Promise.resolve()
    expect(u.controller.files).toHaveLength(1)
    u.form.removeEventListener('reset', cancel)
    u.form.reset()
    await Promise.resolve()
    expect(u.controller.files).toEqual([])
    expect(Array.from(u.input.files!)).toEqual([])
    expect(u.onChange).toHaveBeenCalledOnce()
    u.controller.disconnect()
    u.controller.connect(u.dropzone)
    u.controller.connect(u.dropzone)
    u.select(file('two.txt'))
    expect(u.onChange).toHaveBeenCalledTimes(2)
    u.controller.disconnect()
  })
})
