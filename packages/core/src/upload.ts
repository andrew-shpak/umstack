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
  const index = Math.max(0, Math.min(units.length - 1, Math.floor(Math.log(bytes) / Math.log(1024))))
  return `${Number((bytes / 1024 ** index).toFixed(2))} ${units[index]}`
}
