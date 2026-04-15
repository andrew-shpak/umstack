import '@umstack/core/css/upload'

function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}

export class UmUpload extends HTMLElement {
  static observedAttributes = [
    'name', 'label', 'description', 'error-message',
    'placeholder', 'hint', 'accept', 'multiple',
    'max-size', 'max-files', 'disabled', 'required',
  ]

  private _files: File[] = []
  private _isDragging = false
  private _dragCounter = 0
  private _wrapperEl: HTMLElement | null = null
  private _inputEl: HTMLInputElement | null = null

  connectedCallback() {
    this._render()
  }

  attributeChangedCallback() {
    if (!this.isConnected) return
    this._render()
  }

  get files(): File[] {
    return [...this._files]
  }

  private _validateFiles(fileList: FileList | File[]): File[] {
    const multiple = this.hasAttribute('multiple')
    const maxSize = this.getAttribute('max-size')
    const maxFiles = this.getAttribute('max-files')
    let arr = Array.from(fileList)
    if (!multiple && arr.length > 1) arr = [arr[0]]
    if (maxFiles && arr.length > parseInt(maxFiles)) arr = arr.slice(0, parseInt(maxFiles))
    if (maxSize) arr = arr.filter((f) => f.size <= parseInt(maxSize))
    return arr
  }

  private _syncInput() {
    if (!this._inputEl) return
    const dt = new DataTransfer()
    for (const f of this._files) dt.items.add(f)
    this._inputEl.files = dt.files
  }

  private _addFiles(fileList: FileList | File[]) {
    const multiple = this.hasAttribute('multiple')
    const maxFiles = this.getAttribute('max-files')
    const valid = this._validateFiles(fileList)

    if (multiple) {
      this._files = [...this._files, ...valid]
      if (maxFiles) this._files = this._files.slice(0, parseInt(maxFiles))
    } else {
      this._files = valid.length > 0 ? [valid[0]] : []
    }

    this._syncInput()
    this.dispatchEvent(new CustomEvent('files-change', { detail: { files: [...this._files] }, bubbles: true }))
    this._render()
  }

  private _removeFile(index: number) {
    this._files = this._files.filter((_, i) => i !== index)
    this._syncInput()
    this.dispatchEvent(new CustomEvent('files-change', { detail: { files: [...this._files] }, bubbles: true }))
    this._render()
  }

  private _render() {
    const name = this.getAttribute('name')
    const label = this.getAttribute('label')
    const description = this.getAttribute('description')
    const errorMessage = this.getAttribute('error-message')
    const placeholder = this.getAttribute('placeholder') || 'Drop files here or click to browse'
    const hint = this.getAttribute('hint')
    const accept = this.getAttribute('accept')
    const multiple = this.hasAttribute('multiple')
    const maxSize = this.getAttribute('max-size')
    const disabled = this.hasAttribute('disabled')
    const required = this.hasAttribute('required')

    const wrapper = document.createElement('div')
    wrapper.className = 'upload-wrapper'
    if (disabled) wrapper.dataset.disabled = 'true'
    if (required) wrapper.dataset.required = 'true'
    if (errorMessage) wrapper.dataset.invalid = 'true'

    // Label
    if (label) {
      const labelEl = document.createElement('label')
      labelEl.className = 'upload-label'
      labelEl.textContent = label
      wrapper.appendChild(labelEl)
    }

    // Dropzone
    const dropzone = document.createElement('div')
    dropzone.className = 'upload-dropzone'
    if (this._isDragging) dropzone.dataset.dragging = 'true'
    if (disabled) dropzone.dataset.disabled = 'true'

    // Input
    const input = document.createElement('input')
    input.type = 'file'
    if (name) input.name = name
    if (accept) input.accept = accept
    if (multiple) input.multiple = true
    if (disabled) input.disabled = true
    if (required && this._files.length === 0) input.required = true

    input.addEventListener('change', (e) => {
      const target = e.target as HTMLInputElement
      if (target.files && target.files.length > 0) {
        this._addFiles(target.files)
      }
    })
    this._inputEl = input

    // Upload icon
    const icon = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
    icon.setAttribute('class', 'upload-dropzone-icon')
    icon.setAttribute('viewBox', '0 0 24 24')
    icon.setAttribute('fill', 'none')
    icon.setAttribute('stroke', 'currentColor')
    icon.setAttribute('stroke-width', '1.5')
    const iconPath = document.createElementNS('http://www.w3.org/2000/svg', 'path')
    iconPath.setAttribute('stroke-linecap', 'round')
    iconPath.setAttribute('stroke-linejoin', 'round')
    iconPath.setAttribute('d', 'M12 16.5V9.75m0 0 3 3m-3-3-3 3M6.75 19.5a4.5 4.5 0 0 1-1.41-8.775 5.25 5.25 0 0 1 10.233-2.33 3 3 0 0 1 3.758 3.848A3.752 3.752 0 0 1 18 19.5H6.75Z')
    icon.appendChild(iconPath)

    const text = document.createElement('p')
    text.className = 'upload-dropzone-text'
    text.textContent = placeholder

    dropzone.appendChild(input)
    dropzone.appendChild(icon)
    dropzone.appendChild(text)

    if (hint || accept) {
      const hintEl = document.createElement('p')
      hintEl.className = 'upload-dropzone-hint'
      hintEl.textContent = hint || accept || ''
      dropzone.appendChild(hintEl)
    }

    if (maxSize) {
      const sizeHint = document.createElement('p')
      sizeHint.className = 'upload-dropzone-hint'
      sizeHint.textContent = `Max size: ${formatFileSize(parseInt(maxSize))}`
      dropzone.appendChild(sizeHint)
    }

    // Drag and drop events
    dropzone.addEventListener('dragenter', (e) => {
      e.preventDefault()
      e.stopPropagation()
      this._dragCounter++
      if ((e as DragEvent).dataTransfer?.items?.length) {
        this._isDragging = true
        dropzone.dataset.dragging = 'true'
      }
    })

    dropzone.addEventListener('dragleave', (e) => {
      e.preventDefault()
      e.stopPropagation()
      this._dragCounter--
      if (this._dragCounter === 0) {
        this._isDragging = false
        delete dropzone.dataset.dragging
      }
    })

    dropzone.addEventListener('dragover', (e) => {
      e.preventDefault()
      e.stopPropagation()
    })

    dropzone.addEventListener('drop', (e) => {
      e.preventDefault()
      e.stopPropagation()
      this._isDragging = false
      this._dragCounter = 0
      if (disabled) return
      const dropped = (e as DragEvent).dataTransfer?.files
      if (dropped && dropped.length > 0) {
        this._addFiles(dropped)
      }
    })

    wrapper.appendChild(dropzone)

    // File list
    if (this._files.length > 0) {
      const fileList = document.createElement('div')
      fileList.className = 'upload-file-list'

      this._files.forEach((file, index) => {
        const item = document.createElement('div')
        item.className = 'upload-file-item'

        const info = document.createElement('div')
        info.className = 'upload-file-info'

        // Document icon
        const docIcon = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
        docIcon.setAttribute('class', 'upload-file-icon')
        docIcon.setAttribute('viewBox', '0 0 24 24')
        docIcon.setAttribute('fill', 'none')
        docIcon.setAttribute('stroke', 'currentColor')
        docIcon.setAttribute('stroke-width', '1.5')
        const docPath = document.createElementNS('http://www.w3.org/2000/svg', 'path')
        docPath.setAttribute('stroke-linecap', 'round')
        docPath.setAttribute('stroke-linejoin', 'round')
        docPath.setAttribute('d', 'M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z')
        docIcon.appendChild(docPath)

        const details = document.createElement('div')
        details.className = 'upload-file-details'

        const nameEl = document.createElement('span')
        nameEl.className = 'upload-file-name'
        nameEl.textContent = file.name

        const sizeEl = document.createElement('span')
        sizeEl.className = 'upload-file-size'
        sizeEl.textContent = formatFileSize(file.size)

        details.appendChild(nameEl)
        details.appendChild(sizeEl)
        info.appendChild(docIcon)
        info.appendChild(details)

        // Remove button
        const removeBtn = document.createElement('button')
        removeBtn.type = 'button'
        removeBtn.className = 'upload-file-remove'
        if (disabled) removeBtn.disabled = true

        const removeIcon = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
        removeIcon.setAttribute('viewBox', '0 0 24 24')
        removeIcon.setAttribute('fill', 'none')
        removeIcon.setAttribute('stroke', 'currentColor')
        removeIcon.setAttribute('stroke-width', '1.5')
        const removePath = document.createElementNS('http://www.w3.org/2000/svg', 'path')
        removePath.setAttribute('stroke-linecap', 'round')
        removePath.setAttribute('stroke-linejoin', 'round')
        removePath.setAttribute('d', 'M6 18 18 6M6 6l12 12')
        removeIcon.appendChild(removePath)
        removeBtn.appendChild(removeIcon)

        removeBtn.addEventListener('click', () => this._removeFile(index))

        item.appendChild(info)
        item.appendChild(removeBtn)
        fileList.appendChild(item)
      })

      wrapper.appendChild(fileList)
    }

    // Description/Error
    if (description) {
      const descEl = document.createElement('p')
      descEl.className = 'upload-description'
      descEl.textContent = description
      wrapper.appendChild(descEl)
    }

    if (errorMessage) {
      const errEl = document.createElement('p')
      errEl.className = 'upload-error-message'
      errEl.textContent = errorMessage
      wrapper.appendChild(errEl)
    }

    this._wrapperEl = wrapper
    this.replaceChildren(wrapper)
  }
}
