import { describe, it, expect, beforeAll } from 'vitest'
import { UmUpload } from '../elements/um-upload.js'

beforeAll(() => {
  if (!customElements.get('um-upload')) {
    customElements.define('um-upload', UmUpload)
  }
})

describe('UmUpload', () => {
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
