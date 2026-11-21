import { mergeAriaIds } from '@umstack/core'
import '@umstack/core/css/upload'
import { cls } from '@umstack/core'
import { createUniqueId, omit, createSignal, For, type ParentProps } from 'solid-js'

function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}

export interface UploadProps {
  'aria-label'?: string
  'aria-labelledby'?: string
  'aria-describedby'?: string
  name?: string
  label?: string
  description?: string
  errorMessage?: string
  placeholder?: string
  hint?: string
  accept?: string
  multiple?: boolean
  maxSize?: number
  maxFiles?: number
  disabled?: boolean
  required?: boolean
  onFilesChange?: (files: File[]) => void
  class?: string
}

export function Upload(props: UploadProps) {
  const fieldId = createUniqueId()
  const others = omit(props, 'aria-label', 'aria-labelledby', 'aria-describedby',
    'name', 'label', 'description', 'errorMessage', 'placeholder',
    'hint', 'accept', 'multiple', 'maxSize', 'maxFiles',
    'disabled', 'required', 'onFilesChange', 'class'
  )

  const [files, setFiles] = createSignal<File[]>([])
  const [isDragging, setIsDragging] = createSignal(false)
  let inputRef!: HTMLInputElement
  let dragCounter = 0

  function validateFiles(fileList: FileList | File[]): File[] {
    let arr = Array.from(fileList)
    if (!props.multiple && arr.length > 1) arr = [arr[0]]
    if (props.maxFiles && arr.length > props.maxFiles) arr = arr.slice(0, props.maxFiles)
    if (props.maxSize) arr = arr.filter((f) => f.size <= props.maxSize!)
    return arr
  }

  function syncInput(newFiles: File[]) {
    if (!inputRef) return
    const dt = new DataTransfer()
    for (const f of newFiles) dt.items.add(f)
    inputRef.files = dt.files
  }

  function addFiles(fileList: FileList | File[]) {
    const valid = validateFiles(fileList)
    let newFiles: File[]
    if (props.multiple) {
      newFiles = [...files(), ...valid]
      if (props.maxFiles) newFiles = newFiles.slice(0, props.maxFiles)
    } else {
      newFiles = valid.length > 0 ? [valid[0]] : []
    }
    setFiles(newFiles)
    syncInput(newFiles)
    props.onFilesChange?.(newFiles)
  }

  function removeFile(index: number) {
    const newFiles = files().filter((_, i) => i !== index)
    setFiles(newFiles)
    syncInput(newFiles)
    props.onFilesChange?.(newFiles)
  }

  return (
    <div
      class={cls('upload-wrapper', props.class)}
      data-disabled={props.disabled ? 'true' : undefined}
      data-required={props.required ? 'true' : undefined}
      data-invalid={props.errorMessage ? 'true' : undefined}
      {...others}
    >
      {props.label && <label for={fieldId} class="upload-label">{props.label}</label>}

      <div
        class="upload-dropzone"
        data-dragging={isDragging() ? 'true' : undefined}
        data-disabled={props.disabled ? 'true' : undefined}
        onDragEnter={(e) => {
          e.preventDefault()
          e.stopPropagation()
          dragCounter++
          if (e.dataTransfer?.items?.length) setIsDragging(true)
        }}
        onDragLeave={(e) => {
          e.preventDefault()
          e.stopPropagation()
          dragCounter--
          if (dragCounter === 0) setIsDragging(false)
        }}
        onDragOver={(e) => {
          e.preventDefault()
          e.stopPropagation()
        }}
        onDrop={(e) => {
          e.preventDefault()
          e.stopPropagation()
          setIsDragging(false)
          dragCounter = 0
          if (props.disabled) return
          const dropped = e.dataTransfer?.files
          if (dropped && dropped.length > 0) addFiles(dropped)
        }}
      >
        <input
          id={fieldId}
          aria-label={props['aria-label']}
          aria-labelledby={props['aria-labelledby']}
          aria-describedby={mergeAriaIds(props['aria-describedby'], props.description ? `${fieldId}-description` : undefined, props.errorMessage ? `${fieldId}-error` : undefined)}
          ref={inputRef}
          type="file"
          name={props.name}
          accept={props.accept}
          multiple={props.multiple}
          disabled={props.disabled}
          required={props.required && files().length === 0}
          aria-invalid={props.errorMessage ? 'true' : undefined}
          onChange={(e) => {
            const selected = e.target.files
            if (selected && selected.length > 0) addFiles(selected)
          }}
        />
        <svg
          class="upload-dropzone-icon"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="1.5"
        >
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            d="M12 16.5V9.75m0 0 3 3m-3-3-3 3M6.75 19.5a4.5 4.5 0 0 1-1.41-8.775 5.25 5.25 0 0 1 10.233-2.33 3 3 0 0 1 3.758 3.848A3.752 3.752 0 0 1 18 19.5H6.75Z"
          />
        </svg>
        <p class="upload-dropzone-text">{props.placeholder || 'Drop files here or click to browse'}</p>
        {(props.hint || props.accept) && <p class="upload-dropzone-hint">{props.hint ?? props.accept}</p>}
        {props.maxSize && <p class="upload-dropzone-hint">Max size: {formatFileSize(props.maxSize)}</p>}
      </div>

      {files().length > 0 && (
        <div class="upload-file-list">
          <For each={files()}>
            {(file, index) => (
              <div class="upload-file-item">
                <div class="upload-file-info">
                  <svg
                    class="upload-file-icon"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="1.5"
                  >
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z"
                    />
                  </svg>
                  <div class="upload-file-details">
                    <span class="upload-file-name">{file.name}</span>
                    <span class="upload-file-size">{formatFileSize(file.size)}</span>
                  </div>
                </div>
                <button
                  type="button"
                  class="upload-file-remove"
                  disabled={props.disabled}
                  onClick={() => removeFile(index())}
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M6 18 18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            )}
          </For>
        </div>
      )}

      {props.description && <p class="upload-description" id={`${fieldId}-description`}>{props.description}</p>}
      {props.errorMessage && <p class="upload-error-message" id={`${fieldId}-error`}>{props.errorMessage}</p>}
    </div>
  )
}
