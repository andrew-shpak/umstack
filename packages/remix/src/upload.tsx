import type { Handle, RemixNode } from '@remix-run/component'
import { cls } from '@umstack/core'
import '@umstack/core/css/upload'

export interface UploadSetup {
  accept?: string
  multiple?: boolean
  maxSize?: number
  maxFiles?: number
}

export interface UploadProps {
  name?: string
  label?: string
  description?: string
  errorMessage?: string
  placeholder?: string
  hint?: string
  disabled?: boolean
  required?: boolean
  class?: string
}

export function Upload(handle: Handle, setup: UploadSetup = {}) {
  const { accept, multiple, maxSize } = setup

  return ({
    name,
    label,
    description,
    errorMessage,
    placeholder = 'Drop files here or click to browse',
    hint,
    disabled,
    required,
    class: className,
  }: UploadProps) => (
    <div
      class={cls('upload-wrapper', className)}
      data-disabled={disabled ? 'true' : undefined}
      data-required={required ? 'true' : undefined}
      data-invalid={errorMessage ? 'true' : undefined}
    >
      {label && <label class="upload-label">{label}</label>}

      <div
        class="upload-dropzone"
        data-disabled={disabled ? 'true' : undefined}
      >
        <input
          type="file"
          name={name}
          accept={accept}
          multiple={multiple}
          disabled={disabled}
          required={required}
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
        <p class="upload-dropzone-text">{placeholder}</p>
        {(hint || accept) && <p class="upload-dropzone-hint">{hint ?? accept}</p>}
      </div>

      {description && <p class="upload-description">{description}</p>}
      {errorMessage && <p class="upload-error-message">{errorMessage}</p>}
    </div>
  )
}
