export interface UploadOptions {
  accept?: string
  multiple?: boolean
  maxFiles?: number
  maxSize?: number
}
export interface RejectedFile { file: File; reason: 'type' | 'size' | 'count' }

export function selectUploadFiles(current: readonly File[], incoming: readonly File[], options: UploadOptions = {}): { files: File[]; rejected: RejectedFile[] } {
  const accept = options.accept?.split(',').map(value => value.trim().toLowerCase()).filter(Boolean) ?? []
  const maxSize = options.maxSize !== undefined && Number.isFinite(options.maxSize) ? Math.max(0, options.maxSize) : Infinity
  const maxFiles = options.maxFiles !== undefined && Number.isFinite(options.maxFiles) ? Math.max(0, Math.floor(options.maxFiles)) : Infinity
  const limit = options.multiple ? maxFiles : Math.min(1, maxFiles)
  const files = options.multiple ? [...current] : []
  const rejected: RejectedFile[] = []
  for (const file of incoming) {
    const matches = !accept.length || accept.some(pattern => pattern.startsWith('.')
      ? file.name.toLowerCase().endsWith(pattern)
      : pattern.endsWith('/*') ? file.type.toLowerCase().startsWith(pattern.slice(0, -1)) : file.type.toLowerCase() === pattern)
    const reason = !matches ? 'type' : file.size > maxSize ? 'size' : files.length >= limit ? 'count' : undefined
    if (reason) rejected.push({ file, reason })
    else files.push(file)
  }
  return { files: !options.multiple && !files.length && rejected.length ? [...current] : files, rejected }
}

export function formatFileSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B'
  const units = ['B', 'KB', 'MB', 'GB', 'TB']
  let index = Math.max(0, Math.min(units.length - 1, Math.floor(Math.log(bytes) / Math.log(1024))))
  let size = Number((bytes / 1024 ** index).toFixed(2))
  // Rounding can reach the next unit (1048575 B is 1023.999 KB): show 1 MB, not 1024 KB.
  if (size >= 1024 && index < units.length - 1) size = Number((bytes / 1024 ** ++index).toFixed(2))
  return `${size} ${units[index]}`
}

export function uploadRejectionMessage(rejected: readonly RejectedFile[]): string {
  const first = rejected[0]
  if (!first) return ''
  if (first.reason === 'type') return `${first.file.name}: file type is not allowed.`
  if (first.reason === 'size') return `${first.file.name}: file is too large.`
  return `${first.file.name}: too many files.`
}

export function syncUploadInput(input: HTMLInputElement, files: readonly File[]) {
  if (!files.length) { input.value = ''; return }
  const transfer = new DataTransfer()
  for (const file of files) transfer.items.add(file)
  input.files = transfer.files
}

export interface UploadControllerOptions {
  getOptions: () => UploadOptions
  onUpdate: () => void
  onChange?: (files: File[]) => void
  onReject?: (rejected: RejectedFile[]) => void
}

/** Owns a persistent native file input, including drop, removal, and form reset. */
export class UploadController {
  private selected: File[]
  private rejected: RejectedFile[] = []
  private events: AbortController | undefined
  private dragDepth = 0
  dragging = false
  invalid = false
  constructor(readonly input: HTMLInputElement, private options: UploadControllerOptions) {
    this.selected = Array.from(input.files ?? [])
  }
  get files() { return [...this.selected] }
  get errorMessage() {
    const current = selectUploadFiles([], this.selected, this.options.getOptions()).rejected
    return uploadRejectionMessage(current.length ? current : this.rejected)
  }
  connect(dropzone: HTMLElement) {
    this.disconnect()
    const events = this.events = new AbortController()
    const { signal } = events
    this.input.addEventListener('change', () => {
      if (this.input.disabled) return
      const incoming = Array.from(this.input.files ?? [])
      if (incoming.length) this.addFiles(incoming)
      else this.clear()
    }, { signal })
    this.input.addEventListener('invalid', () => { this.invalid = true; this.options.onUpdate() }, { signal })
    this.input.form?.addEventListener('reset', event => {
      queueMicrotask(() => {
        if (!event.defaultPrevented && !signal.aborted) this.clear(false)
      })
    }, { signal })
    const stop = (event: DragEvent) => { event.preventDefault(); event.stopPropagation() }
    dropzone.addEventListener('dragenter', event => {
      stop(event)
      if (this.input.disabled || !event.dataTransfer?.items.length) return
      this.dragDepth++
      this.setDragging(true)
    }, { signal })
    dropzone.addEventListener('dragleave', event => {
      stop(event)
      this.dragDepth = Math.max(0, this.dragDepth - 1)
      if (!this.dragDepth) this.setDragging(false)
    }, { signal })
    dropzone.addEventListener('dragover', stop, { signal })
    dropzone.addEventListener('drop', event => {
      stop(event)
      this.dragDepth = 0
      this.setDragging(false)
      if (event.dataTransfer?.files.length) this.addFiles(Array.from(event.dataTransfer.files))
    }, { signal })
  }
  disconnect() { this.events?.abort(); this.dragDepth = 0; this.dragging = false }
  addFiles(incoming: readonly File[]) {
    if (this.input.disabled) return
    const result = selectUploadFiles(this.selected, incoming, this.options.getOptions())
    const changed = result.files.length !== this.selected.length || result.files.some((file, index) => file !== this.selected[index])
    this.selected = result.files
    this.rejected = result.rejected
    this.invalid = false
    syncUploadInput(this.input, this.selected)
    this.options.onUpdate()
    if (changed) this.options.onChange?.(this.files)
    if (result.rejected.length) this.options.onReject?.([...result.rejected])
  }
  removeFile(index: number) {
    if (this.input.disabled || index < 0 || index >= this.selected.length) return
    this.selected.splice(index, 1)
    this.rejected = []
    this.invalid = false
    syncUploadInput(this.input, this.selected)
    this.options.onUpdate()
    this.options.onChange?.(this.files)
  }
  clear(notify = true) {
    const changed = this.selected.length > 0
    this.selected = []
    this.rejected = []
    this.invalid = false
    syncUploadInput(this.input, this.selected)
    this.options.onUpdate()
    if (notify && changed) this.options.onChange?.(this.files)
  }
  private setDragging(value: boolean) {
    if (this.dragging === value) return
    this.dragging = value
    this.options.onUpdate()
  }
}
