import '@umstack/core/css/upload'
import { UploadController, accessibilityAttributes, formatFileSize, syncAriaAttributes } from '@umstack/core'
import type { UploadOptions } from '@umstack/core'
import { createXIcon } from '../icons.js'

let uploadId = 0

interface UploadFileRow {
  file: File
  element: HTMLDivElement
  remove: HTMLButtonElement
  index: number
}

export class UmUpload extends HTMLElement {
  static observedAttributes = [...accessibilityAttributes,
    'name', 'label', 'description', 'error-message', 'placeholder', 'hint', 'accept',
    'multiple', 'max-size', 'max-files', 'disabled', 'required', 'aria-label',
  ]
  private _id = `um-upload-${++uploadId}`
  private _controller: UploadController | undefined
  private _wrapper: HTMLDivElement | undefined
  private _input: HTMLInputElement | undefined
  private _dropzone: HTMLDivElement | undefined
  private _label: HTMLLabelElement | undefined
  private _description: HTMLParagraphElement | undefined
  private _error: HTMLParagraphElement | undefined
  private _text: HTMLParagraphElement | undefined
  private _hint: HTMLParagraphElement | undefined
  private _sizeHint: HTMLParagraphElement | undefined
  private _list: HTMLDivElement | undefined
  private _fileRows: UploadFileRow[] = []

  connectedCallback() {
    if (!this._wrapper) this._build()
    this._patch()
    this._controller!.connect(this._dropzone!)
    syncAriaAttributes(this, this.querySelector('input[type="file"]'))
  }
  disconnectedCallback() { this._controller?.disconnect() }
  attributeChangedCallback() {
    if (this._wrapper) this._patch()
    syncAriaAttributes(this, this.querySelector('input[type="file"]'))
  }
  get files(): File[] { return this._controller?.files ?? [] }

  private _options(): UploadOptions {
    const number = (name: string) => this.hasAttribute(name) ? Number(this.getAttribute(name)) : undefined
    return { accept: this.getAttribute('accept') ?? undefined, multiple: this.hasAttribute('multiple'), maxSize: number('max-size'), maxFiles: number('max-files') }
  }
  private _build() {
    const wrapper = this._wrapper = document.createElement('div')
    wrapper.className = 'upload-wrapper'
    this._label = document.createElement('label')
    this._label.className = 'upload-label'
    this._label.htmlFor = this._id
    const dropzone = this._dropzone = document.createElement('div')
    dropzone.className = 'upload-dropzone'
    const input = this._input = document.createElement('input')
    input.type = 'file'
    input.id = this._id
    const icon = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
    icon.setAttribute('class', 'upload-dropzone-icon')
    icon.setAttribute('aria-hidden', 'true')
    icon.setAttribute('viewBox', '0 0 24 24')
    icon.setAttribute('fill', 'none')
    icon.setAttribute('stroke', 'currentColor')
    icon.setAttribute('stroke-width', '1.5')
    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path')
    path.setAttribute('d', 'M12 16.5V9.75m0 0 3 3m-3-3-3 3M6.75 19.5a4.5 4.5 0 0 1-1.41-8.775 5.25 5.25 0 0 1 10.233-2.33 3 3 0 0 1 3.758 3.848A3.752 3.752 0 0 1 18 19.5H6.75Z')
    icon.append(path)
    const paragraph = (className: string, id?: string) => {
      const el = document.createElement('p')
      el.className = className
      if (id) el.id = id
      return el
    }
    this._text = paragraph('upload-dropzone-text')
    this._hint = paragraph('upload-dropzone-hint', `${this._id}-hint`)
    this._sizeHint = paragraph('upload-dropzone-hint', `${this._id}-size`)
    this._description = paragraph('upload-description', `${this._id}-description`)
    this._error = paragraph('upload-error-message', `${this._id}-error`)
    this._error.setAttribute('aria-live', 'polite')
    this._list = document.createElement('div')
    this._list.className = 'upload-file-list'
    this._list.style.display = 'none'
    dropzone.append(input, icon, this._text, this._hint, this._sizeHint)
    wrapper.append(this._label, dropzone, this._list, this._description, this._error)
    this.replaceChildren(wrapper)
    this._controller = new UploadController(input, {
      getOptions: () => this._options(),
      onUpdate: () => {
        this._patch()
        syncAriaAttributes(this, this._input ?? null)
        this._renderFiles()
      },
      onChange: files => this.dispatchEvent(new CustomEvent('files-change', { detail: { files }, bubbles: true, composed: true })),
      onReject: rejected => this.dispatchEvent(new CustomEvent('files-rejected', { detail: { rejected }, bubbles: true, composed: true })),
    })
  }
  private _patch() {
    const input = this._input!
    const options = this._options()
    input.name = this.getAttribute('name') ?? ''
    input.accept = options.accept ?? ''
    input.multiple = !!options.multiple
    input.disabled = this.hasAttribute('disabled')
    input.required = this.hasAttribute('required')
    const label = this.getAttribute('label') ?? ''
    const ariaLabel = this.getAttribute('aria-label') || (!label ? 'Upload files' : '')
    if (ariaLabel) input.setAttribute('aria-label', ariaLabel)
    else input.removeAttribute('aria-label')
    const setText = (el: HTMLElement, text: string) => { el.textContent = text; el.hidden = !text }
    setText(this._label!, label)
    setText(this._text!, this.getAttribute('placeholder') || 'Drop files here or click to browse')
    setText(this._hint!, this.getAttribute('hint') || options.accept || '')
    setText(this._sizeHint!, options.maxSize !== undefined && Number.isFinite(options.maxSize) ? `Max size: ${formatFileSize(options.maxSize)}` : '')
    setText(this._description!, this.getAttribute('description') ?? '')
    let error = this.getAttribute('error-message') || this._controller!.errorMessage
    input.setCustomValidity(error)
    if (!error && this._controller!.invalid && input.validity.valueMissing) error = 'Please select a file.'
    setText(this._error!, error)
    const described = [this._description!, this._hint!, this._sizeHint!, this._error!].filter(el => !el.hidden).map(el => el.id).join(' ')
    if (described) input.setAttribute('aria-describedby', described)
    else input.removeAttribute('aria-describedby')
    input.setAttribute('aria-invalid', String(!!error))
    const flag = (el: HTMLElement, name: string, active: boolean) => {
      if (active) el.setAttribute(name, 'true')
      else el.removeAttribute(name)
    }
    flag(this._wrapper!, 'data-disabled', input.disabled)
    flag(this._wrapper!, 'data-required', input.required)
    flag(this._wrapper!, 'data-invalid', !!error)
    flag(this._dropzone!, 'data-disabled', input.disabled)
    flag(this._dropzone!, 'data-dragging', !input.disabled && this._controller!.dragging)
    for (const row of this._fileRows) row.remove.disabled = input.disabled
  }
  private _renderFiles() {
    const files = this.files
    if (files.length === this._fileRows.length && files.every((file, index) => file === this._fileRows[index]!.file)) return
    // Keep a queue per identity: the same File may legitimately be added more than once.
    const available = new Map<File, { rows: UploadFileRow[]; used: number }>()
    for (const row of this._fileRows) {
      const group = available.get(row.file)
      if (group) group.rows.push(row)
      else available.set(row.file, { rows: [row], used: 0 })
    }
    this._fileRows = files.map((file, index) => {
      const group = available.get(file)
      const row = group && group.used < group.rows.length
        ? group.rows[group.used++]!
        : this._createFileRow(file)
      row.index = index
      return row
    })
    for (const group of available.values()) {
      for (let index = group.used; index < group.rows.length; index++) {
        const row = group.rows[index]!
        row.index = -1
        row.remove.onclick = null
        row.element.remove()
      }
    }
    // Leave surviving rows in place so an append/removal does not disturb focus.
    let next = this._list!.firstChild
    for (const row of this._fileRows) {
      if (row.element !== next) this._list!.insertBefore(row.element, next)
      next = row.element.nextSibling
    }
    this._list!.style.display = files.length ? '' : 'none'
  }
  private _createFileRow(file: File): UploadFileRow {
    const item = document.createElement('div')
    item.className = 'upload-file-item'
    const info = document.createElement('div')
    info.className = 'upload-file-info'
    const details = document.createElement('div')
    details.className = 'upload-file-details'
    const name = document.createElement('span')
    name.className = 'upload-file-name'
    name.textContent = file.name
    const size = document.createElement('span')
    size.className = 'upload-file-size'
    size.textContent = formatFileSize(file.size)
    details.append(name, size)
    info.append(details)
    const remove = document.createElement('button')
    remove.type = 'button'
    remove.className = 'upload-file-remove'
    remove.disabled = this._input!.disabled
    remove.setAttribute('aria-label', `Remove ${file.name}`)
    const icon = createXIcon()
    icon.setAttribute('aria-hidden', 'true')
    remove.append(icon)
    const row: UploadFileRow = { file, element: item, remove, index: -1 }
    remove.onclick = () => {
      if (this._input!.disabled || row.index < 0) return
      const index = row.index
      this._controller!.removeFile(index)
      ;(this._fileRows[Math.min(index, this._fileRows.length - 1)]?.remove ?? this._input!).focus()
    }
    item.append(info, remove)
    return row
  }
}
