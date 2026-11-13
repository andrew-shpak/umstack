import { on, ref } from '@remix-run/component'
import type { Handle } from '@remix-run/component'
import { cls, UploadController, formatFileSize } from '@umstack/core'
import type { UploadOptions, RejectedFile } from '@umstack/core'
import '@umstack/core/css/upload'

export interface UploadSetup extends UploadOptions {}

export interface UploadProps extends UploadOptions {
  name?: string
  label?: string
  description?: string
  errorMessage?: string
  placeholder?: string
  hint?: string
  disabled?: boolean
  required?: boolean
  class?: string
  onFilesChange?: (files: File[]) => void
  onFilesRejected?: (rejected: RejectedFile[]) => void
}

export function Upload(handle: Handle<UploadProps & { setup?: UploadSetup }>) {
  const setup = handle.props.setup ?? {}

  let props: UploadProps = {}
  let controller: UploadController | undefined
  let input: HTMLInputElement | undefined
  const id = `${handle.id}-upload`
  const getOptions = (): UploadOptions => ({ ...setup, ...props })
  const bind = ref((node: HTMLInputElement, signal) => {
    input = node
    controller = new UploadController(node, {
      getOptions,
      onUpdate: () => handle.update(),
      onChange: files => props.onFilesChange?.(files),
      onReject: rejected => props.onFilesRejected?.(rejected),
    })
    controller.connect(node.parentElement!)
    signal.addEventListener('abort', () => { controller?.disconnect(); input = undefined }, { once: true })
  })
  const remove = (index: number) => {
    if (props.disabled) return
    controller?.removeFile(index)
    handle.queueTask(() => {
      const buttons = input?.closest('.upload-wrapper')?.querySelectorAll<HTMLButtonElement>('.upload-file-remove')
      ;(buttons?.[Math.min(index, buttons.length - 1)] ?? input)?.focus()
    })
  }

  return () => {
    const next = handle.props

    props = next
    const { name, label, description, hint, disabled, required, class: className, placeholder = 'Drop files here or click to browse' } = props
    const { accept, multiple, maxSize } = getOptions()
    const files = controller?.files ?? []
    const customError = props.errorMessage || controller?.errorMessage || ''
    const error = customError || (controller?.invalid && required && !files.length ? 'Please select a file.' : '')
    const sizeHint = maxSize !== undefined && Number.isFinite(maxSize) ? `Max size: ${formatFileSize(maxSize)}` : ''
    const described = [description && `${id}-description`, (hint || accept) && `${id}-hint`, sizeHint && `${id}-size`, error && `${id}-error`].filter(Boolean).join(' ') || undefined
    handle.queueTask(() => input?.setCustomValidity(customError))

    return (
      <div class={cls('upload-wrapper', className)} data-disabled={disabled ? 'true' : undefined} data-required={required ? 'true' : undefined} data-invalid={error ? 'true' : undefined}>
        {label && <label class="upload-label" for={id}>{label}</label>}
        <div class="upload-dropzone" data-disabled={disabled ? 'true' : undefined} data-dragging={!disabled && controller?.dragging ? 'true' : undefined}>
          <input id={id} type="file" name={name} accept={accept} multiple={multiple} disabled={disabled} required={required}
            aria-label={!label ? 'Upload files' : undefined} aria-describedby={described} aria-invalid={!!error} mix={bind} />
          <svg class="upload-dropzone-icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
            <path stroke-linecap="round" stroke-linejoin="round" d="M12 16.5V9.75m0 0 3 3m-3-3-3 3M6.75 19.5a4.5 4.5 0 0 1-1.41-8.775 5.25 5.25 0 0 1 10.233-2.33 3 3 0 0 1 3.758 3.848A3.752 3.752 0 0 1 18 19.5H6.75Z" />
          </svg>
          <p class="upload-dropzone-text">{placeholder}</p>
          {(hint || accept) && <p id={`${id}-hint`} class="upload-dropzone-hint">{hint || accept}</p>}
          {sizeHint && <p id={`${id}-size`} class="upload-dropzone-hint">{sizeHint}</p>}
        </div>
        {files.length > 0 && <div class="upload-file-list">{files.map((file, index) => (
          <div key={`${file.name}-${file.lastModified}-${index}`} class="upload-file-item">
            <div class="upload-file-info"><div class="upload-file-details">
              <span class="upload-file-name">{file.name}</span><span class="upload-file-size">{formatFileSize(file.size)}</span>
            </div></div>
            <button type="button" class="upload-file-remove" disabled={disabled} aria-label={`Remove ${file.name}`} mix={[on('click', () => remove(index))]}>
              <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M6 18 18 6M6 6l12 12" /></svg>
            </button>
          </div>
        ))}</div>}
        {description && <p id={`${id}-description`} class="upload-description">{description}</p>}
        <p id={`${id}-error`} class="upload-error-message" aria-live="polite" hidden={!error}>{error}</p>
      </div>
    )
  }
}
