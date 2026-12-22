<script lang="ts">
  import { formatFileSize, mergeAriaIds, selectUploadFiles, syncUploadInput, uploadRejectionMessage } from '@umstack/core'
  import '@umstack/core/css/upload'
  import type { Snippet } from 'svelte'

  const fieldId = $props.id()

  interface Props {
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
    children?: Snippet
  }

  let {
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
  }: Props = $props()

  let rejection = $state('')
  const error = $derived(errorMessage || rejection)

  function applyLimits(event: Event & { currentTarget: HTMLInputElement }) {
    const input = event.currentTarget
    const { files, rejected } = selectUploadFiles([], Array.from(input.files ?? []), { accept, multiple, maxFiles, maxSize })
    rejection = uploadRejectionMessage(rejected)
    if (rejected.length) syncUploadInput(input, files)
  }
</script>

<div
  class="upload-wrapper"
  data-disabled={disabled ? 'true' : undefined}
  data-required={required ? 'true' : undefined}
  data-invalid={error ? 'true' : undefined}
>
  {#if label}
    <label for={fieldId} class="upload-label">{label}</label>
  {/if}

  <div
    class="upload-dropzone"
    data-disabled={disabled ? 'true' : undefined}
  >
    <input
        id={fieldId}
        aria-label={ariaLabel}
        aria-labelledby={ariaLabelledby}
        aria-describedby={mergeAriaIds(ariaDescribedby, description ? `${fieldId}-description` : undefined, error ? `${fieldId}-error` : undefined)}
        aria-invalid={!!error || undefined}
      type="file"
      {name}
      {accept}
      {multiple}
      {disabled}
      {required}
      onchange={applyLimits}
    />
    <svg
      aria-hidden="true"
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
    {#if hint || accept}
      <p class="upload-dropzone-hint">{hint ?? accept}</p>
    {/if}
    {#if maxSize}
      <p class="upload-dropzone-hint">Max size: {formatFileSize(maxSize)}</p>
    {/if}
  </div>

  {#if description}
    <p class="upload-description" id={`${fieldId}-description`}>{description}</p>
  {/if}
  {#if error}
    <p class="upload-error-message" id={`${fieldId}-error`}>{error}</p>
  {/if}
</div>
