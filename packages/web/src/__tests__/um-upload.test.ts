import { describe, it, expect, beforeAll } from 'vitest'
import { UmUpload } from '../elements/um-upload.js'

beforeAll(() => {
  if (!customElements.get('um-upload')) {
    customElements.define('um-upload', UmUpload)
  }
})

describe('UmUpload', () => {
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
