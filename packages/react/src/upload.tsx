import { mergeAriaIds } from '@umstack/core'
import '@umstack/core/css/upload'
import { cls } from '@umstack/core'
import { useId, useState, useRef, useCallback, type ReactNode, type Ref } from 'react'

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
  className?: string
  ref?: Ref<HTMLDivElement>
}

export function Upload({
  'aria-label': ariaLabel,
  'aria-labelledby': ariaLabelledby,
  'aria-describedby': ariaDescribedby,
  name,
  label,
  description,
  errorMessage,
  placeholder = 'Drop files here or click to browse',
  hint,
  accept,
  multiple,
  maxSize,
  maxFiles,
  disabled,
  required,
  onFilesChange,
  className,
  ref,
}: UploadProps) {
  const fieldId = useId()
  const [files, setFiles] = useState<File[]>([])
  const [isDragging, setIsDragging] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const dragCounterRef = useRef(0)

  const validateFiles = useCallback(
    (fileList: FileList | File[]): File[] => {
      let arr = Array.from(fileList)
      if (!multiple && arr.length > 1) arr = [arr[0]]
      if (maxFiles && arr.length > maxFiles) arr = arr.slice(0, maxFiles)
      if (maxSize) arr = arr.filter((f) => f.size <= maxSize)
      return arr
    },
    [multiple, maxFiles, maxSize],
  )

  const syncInput = useCallback(
    (newFiles: File[]) => {
      if (!inputRef.current) return
      const dt = new DataTransfer()
      for (const f of newFiles) dt.items.add(f)
      inputRef.current.files = dt.files
    },
    [],
  )

  const addFiles = useCallback(
    (fileList: FileList | File[]) => {
      const valid = validateFiles(fileList)
      let newFiles: File[]
      if (multiple) {
        newFiles = [...files, ...valid]
        if (maxFiles) newFiles = newFiles.slice(0, maxFiles)
      } else {
        newFiles = valid.length > 0 ? [valid[0]] : []
      }
      setFiles(newFiles)
      syncInput(newFiles)
      onFilesChange?.(newFiles)
    },
    [files, multiple, maxFiles, validateFiles, syncInput, onFilesChange],
  )

  const removeFile = useCallback(
    (index: number) => {
      const newFiles = files.filter((_, i) => i !== index)
      setFiles(newFiles)
      syncInput(newFiles)
      onFilesChange?.(newFiles)
    },
    [files, syncInput, onFilesChange],
  )

  return (
    <div
      ref={ref}
      className={cls('upload-wrapper', className)}
      data-disabled={disabled ? 'true' : undefined}
      data-required={required ? 'true' : undefined}
      data-invalid={errorMessage ? 'true' : undefined}
    >
      {label && <label htmlFor={fieldId} className="upload-label">{label}</label>}

      <div
        className="upload-dropzone"
        data-dragging={isDragging ? 'true' : undefined}
        data-disabled={disabled ? 'true' : undefined}
        onDragEnter={(e) => {
          e.preventDefault()
          e.stopPropagation()
          dragCounterRef.current++
          if (e.dataTransfer?.items?.length) setIsDragging(true)
        }}
        onDragLeave={(e) => {
          e.preventDefault()
          e.stopPropagation()
          dragCounterRef.current--
          if (dragCounterRef.current === 0) setIsDragging(false)
        }}
        onDragOver={(e) => {
          e.preventDefault()
          e.stopPropagation()
        }}
        onDrop={(e) => {
          e.preventDefault()
          e.stopPropagation()
          setIsDragging(false)
          dragCounterRef.current = 0
          if (disabled) return
          const dropped = e.dataTransfer?.files
          if (dropped && dropped.length > 0) addFiles(dropped)
        }}
      >
        <input
          id={fieldId}
          aria-label={ariaLabel}
          aria-labelledby={ariaLabelledby}
          aria-describedby={mergeAriaIds(ariaDescribedby, description ? `${fieldId}-description` : undefined, errorMessage ? `${fieldId}-error` : undefined)}
          ref={inputRef}
          type="file"
          name={name}
          accept={accept}
          multiple={multiple}
          disabled={disabled}
          required={required && files.length === 0}
          aria-invalid={errorMessage ? true : undefined}
          onChange={(e) => {
            const selected = e.target.files
            if (selected && selected.length > 0) addFiles(selected)
          }}
        />
        <svg
          className="upload-dropzone-icon"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M12 16.5V9.75m0 0 3 3m-3-3-3 3M6.75 19.5a4.5 4.5 0 0 1-1.41-8.775 5.25 5.25 0 0 1 10.233-2.33 3 3 0 0 1 3.758 3.848A3.752 3.752 0 0 1 18 19.5H6.75Z"
          />
        </svg>
        <p className="upload-dropzone-text">{placeholder}</p>
        {(hint || accept) && <p className="upload-dropzone-hint">{hint ?? accept}</p>}
        {maxSize && <p className="upload-dropzone-hint">Max size: {formatFileSize(maxSize)}</p>}
      </div>

      {files.length > 0 && (
        <div className="upload-file-list">
          {files.map((file, index) => (
            <div key={`${file.name}-${index}`} className="upload-file-item">
              <div className="upload-file-info">
                <svg
                  className="upload-file-icon"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z"
                  />
                </svg>
                <div className="upload-file-details">
                  <span className="upload-file-name">{file.name}</span>
                  <span className="upload-file-size">{formatFileSize(file.size)}</span>
                </div>
              </div>
              <button
                type="button"
                className="upload-file-remove"
                disabled={disabled}
                onClick={() => removeFile(index)}
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          ))}
        </div>
      )}

      {description && <p className="upload-description" id={`${fieldId}-description`}>{description}</p>}
      {errorMessage && <p className="upload-error-message" id={`${fieldId}-error`}>{errorMessage}</p>}
    </div>
  )
}
