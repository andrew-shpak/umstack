import { afterEach, describe, it, expect, beforeAll, vi } from 'vitest'
import { UmUpload } from '../elements/um-upload.js'

beforeAll(() => {
  if (!customElements.get('um-upload')) {
    customElements.define('um-upload', UmUpload)
  }
})

afterEach(() => {
  document.body.replaceChildren()
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

function uploadFiles() {
  // jsdom does not implement DataTransfer or a native file picker.
  vi.stubGlobal('DataTransfer', class {
    files: File[] = []
    items = { add: (file: File) => this.files.push(file) }
  })
  const form = document.createElement('form')
  const upload = document.createElement('um-upload') as UmUpload
  upload.setAttribute('multiple', '')
  form.append(upload)
  document.body.append(form)
  const input = upload.querySelector('input')!
  let selected: File[] = []
  Object.defineProperty(input, 'files', { get: () => selected, set: files => { selected = [...files] } })
  Object.defineProperty(input, 'value', { get: () => '', set: () => { selected = [] } })
  const select = (...files: File[]) => {
    selected = files
    input.dispatchEvent(new Event('change'))
  }
  const rows = () => [...upload.querySelectorAll<HTMLElement>('.upload-file-item')]
  const buttons = () => [...upload.querySelectorAll<HTMLButtonElement>('.upload-file-remove')]
  return { upload, input, form, select, rows, buttons }
}

describe('UmUpload', () => {
  it('allocates only the appended file row and retains focused controls in large lists', () => {
    const u = uploadFiles()
    const files = Array.from({ length: 150 }, (_, index) => new File(['text'], `${index}.txt`))
    u.select(...files)
    const rows = u.rows()
    const focused = u.buttons()[75]!
    focused.focus()
    const createElement = vi.spyOn(document, 'createElement')
    const added = new File(['new'], 'new.txt')
    u.select(added)
    expect(createElement.mock.calls.filter(([tag]) => tag === 'button')).toHaveLength(1)
    expect(u.rows().slice(0, files.length)).toEqual(rows)
    expect(document.activeElement).toBe(focused)
    expect(u.upload.files).toEqual([...files, added])
    expect(Array.from(u.input.files!)).toEqual(u.upload.files)
  })

  it('removes only the requested row, refreshes retained indices, and releases removed controls', () => {
    const u = uploadFiles()
    const files = Array.from({ length: 150 }, (_, index) => new File(['text'], `${index}.txt`))
    u.select(...files)
    const rows = u.rows()
    const removed = u.buttons()[75]!
    const next = u.buttons()[76]!
    const change = vi.fn(() => expect(Array.from(u.input.files!)).toEqual(u.upload.files))
    u.upload.addEventListener('files-change', change)
    const createElement = vi.spyOn(document, 'createElement')
    removed.click()
    expect(createElement).not.toHaveBeenCalled()
    expect(u.rows()).toEqual([...rows.slice(0, 75), ...rows.slice(76)])
    expect(document.activeElement).toBe(next)
    expect(u.upload.files).not.toContain(files[75])
    removed.click()
    expect(change).toHaveBeenCalledTimes(1)
    next.click()
    expect(u.upload.files).not.toContain(files[76])
    expect(change).toHaveBeenCalledTimes(2)
    expect(Array.from(u.input.files!)).toEqual(u.upload.files)
  })

  it('keeps repeated File occurrences distinct through reconnect, disable, and reset', async () => {
    const u = uploadFiles()
    const repeated = new File(['same'], 'same.txt')
    const other = new File(['other'], 'other.txt')
    u.select(repeated, other, repeated)
    const rows = u.rows()
    expect(new Set(rows).size).toBe(3)
    u.upload.remove()
    u.form.append(u.upload)
    expect(u.rows()).toEqual(rows)
    u.upload.setAttribute('disabled', '')
    expect(u.buttons().every(button => button.disabled)).toBe(true)
    u.buttons()[2]!.click()
    expect(u.upload.files).toEqual([repeated, other, repeated])
    u.upload.removeAttribute('disabled')
    u.buttons()[2]!.click()
    expect(u.upload.files).toEqual([repeated, other])
    expect(u.rows()).toEqual(rows.slice(0, 2))
    const cancel = (event: Event) => event.preventDefault()
    u.form.addEventListener('reset', cancel)
    u.form.reset()
    await Promise.resolve()
    expect(u.rows()).toEqual(rows.slice(0, 2))
    u.form.removeEventListener('reset', cancel)
    const stale = u.buttons()[0]!
    u.form.reset()
    await Promise.resolve()
    expect(u.rows()).toEqual([])
    expect(u.upload.files).toEqual([])
    expect(u.upload.querySelector<HTMLElement>('.upload-file-list')!.style.display).toBe('none')
    u.select(other)
    stale.click()
    expect(u.upload.files).toEqual([other])
  })

  it('associates labels and validation text and preserves input identity and focus through updates', () => {
    const el = document.createElement('um-upload') as UmUpload
    el.setAttribute('label', 'Attachments')
    el.setAttribute('description', 'Choose text files')
    document.body.append(el)
    const input = el.querySelector('input')!
    expect(el.querySelector('label')!.htmlFor).toBe(input.id)
    expect(input.getAttribute('aria-describedby')).toContain(el.querySelector('.upload-description')!.id)
    input.focus()
    el.setAttribute('error-message', 'Upload failed')
    expect(document.activeElement).toBe(input)
    expect(input.validationMessage).toBe('Upload failed')
    expect(input.getAttribute('aria-invalid')).toBe('true')
    el.removeAttribute('error-message')
    expect(input.validationMessage).toBe('')
    expect(input.getAttribute('aria-invalid')).toBe('false')
    el.remove()
    el.setAttribute('name', 'files')
    document.body.append(el)
    expect(el.querySelector('input')).toBe(input)
    expect(input.name).toBe('files')
    el.remove()
  })

  it('exposes native required validation and clears the presentation on reset', async () => {
    const form = document.createElement('form')
    const el = document.createElement('um-upload') as UmUpload
    el.setAttribute('required', '')
    form.append(el)
    document.body.append(form)
    const input = el.querySelector('input')!
    expect(input.checkValidity()).toBe(false)
    expect(input.getAttribute('aria-invalid')).toBe('true')
    expect(el.querySelector('.upload-error-message')!.textContent).toBe('Please select a file.')
    form.reset()
    await Promise.resolve()
    expect(input.getAttribute('aria-invalid')).toBe('false')
    expect(input.required).toBe(true)
    form.remove()
  })
  it('renders upload wrapper', () => {
    const el = document.createElement('um-upload') as UmUpload
    document.body.appendChild(el)

    const wrapper = el.querySelector('.upload-wrapper')
    expect(wrapper).toBeTruthy()

    el.remove()
  })

  it('renders dropzone', () => {
    const el = document.createElement('um-upload') as UmUpload
    document.body.appendChild(el)

    const dropzone = el.querySelector('.upload-dropzone')
    expect(dropzone).toBeTruthy()

    const input = el.querySelector('input[type="file"]')
    expect(input).toBeTruthy()

    el.remove()
  })

  it('renders label when provided', () => {
    const el = document.createElement('um-upload') as UmUpload
    el.setAttribute('label', 'Upload files')
    document.body.appendChild(el)

    const label = el.querySelector('.upload-label')
    expect(label).toBeTruthy()
    expect(label!.textContent).toBe('Upload files')

    el.remove()
  })

  it('sets disabled state', () => {
    const el = document.createElement('um-upload') as UmUpload
    el.setAttribute('disabled', '')
    document.body.appendChild(el)

    const wrapper = el.querySelector('.upload-wrapper') as HTMLElement
    expect(wrapper.dataset.disabled).toBe('true')

    el.remove()
  })

  it('sets required state', () => {
    const el = document.createElement('um-upload') as UmUpload
    el.setAttribute('required', '')
    document.body.appendChild(el)

    const wrapper = el.querySelector('.upload-wrapper') as HTMLElement
    expect(wrapper.dataset.required).toBe('true')

    el.remove()
  })

  it('shows error message and invalid state', () => {
    const el = document.createElement('um-upload') as UmUpload
    el.setAttribute('error-message', 'File too large')
    document.body.appendChild(el)

    const wrapper = el.querySelector('.upload-wrapper') as HTMLElement
    expect(wrapper.dataset.invalid).toBe('true')

    const error = el.querySelector('.upload-error-message')
    expect(error).toBeTruthy()
    expect(error!.textContent).toBe('File too large')

    el.remove()
  })

  it('renders upload icon in dropzone', () => {
    const el = document.createElement('um-upload') as UmUpload
    document.body.appendChild(el)

    const icon = el.querySelector('.upload-dropzone-icon')
    expect(icon).toBeTruthy()

    el.remove()
  })

  it('sets accept on file input', () => {
    const el = document.createElement('um-upload') as UmUpload
    el.setAttribute('accept', '.pdf,.jpg')
    document.body.appendChild(el)

    const input = el.querySelector('input[type="file"]') as HTMLInputElement
    expect(input.accept).toBe('.pdf,.jpg')

    el.remove()
  })

  it('sets multiple on file input', () => {
    const el = document.createElement('um-upload') as UmUpload
    el.setAttribute('multiple', '')
    document.body.appendChild(el)

    const input = el.querySelector('input[type="file"]') as HTMLInputElement
    expect(input.multiple).toBe(true)

    el.remove()
  })
})
