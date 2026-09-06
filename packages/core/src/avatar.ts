/** Keep complete Unicode graphemes when deriving the first two initials. */
const graphemes = new Intl.Segmenter(undefined, { granularity: 'grapheme' })
export function avatarInitials(name: string): string {
  return name.trim().split(/[\s\-_.]+/u).filter(Boolean).slice(0, 2)
    .map(word => graphemes.segment(word)[Symbol.iterator]().next().value?.segment ?? '').join('').toLocaleUpperCase()
}

export type AvatarImageStatus = 'empty' | 'loading' | 'loaded' | 'error'
export interface AvatarImageOptions {
  src?: string
  onStatusChange?: (status: AvatarImageStatus) => void
  onLoad?: () => void
  onError?: () => void
}

/** Tracks one image request without restarting it on unrelated component updates. */
export class AvatarImageController {
  status: AvatarImageStatus = 'empty'
  private source = ''
  private options: AvatarImageOptions = {}
  constructor(readonly image: HTMLImageElement) {}
  connect(signal: AbortSignal) {
    this.image.addEventListener('load', () => this.finish('loaded'), { signal })
    this.image.addEventListener('error', () => this.finish('error'), { signal })
  }
  update(options: AvatarImageOptions) {
    this.options = options
    const source = options.src?.trim() ?? ''
    if (source !== this.source) {
      this.source = source
      this.status = source ? 'loading' : 'empty'
      if (source) { if (this.image.getAttribute('src') !== source) this.image.setAttribute('src', source) }
      else this.image.removeAttribute('src')
      this.paint()
      options.onStatusChange?.(this.status)
    }
    this.checkCached()
  }
  private checkCached() {
    if (this.source && this.status === 'loading' && this.image.complete) this.finish(this.image.naturalWidth > 0 ? 'loaded' : 'error')
  }
  private finish(status: 'loaded' | 'error') {
    if (!this.source || this.status !== 'loading') return
    this.status = status
    this.paint()
    this.options.onStatusChange?.(status)
    if (status === 'loaded') this.options.onLoad?.()
    else this.options.onError?.()
  }
  private paint() {
    this.image.dataset.loaded = String(this.status === 'loaded')
    this.image.hidden = this.status !== 'loaded'
  }
}

export interface AvatarGroupOptions {
  max?: number
  /** Explicit number of additional people represented by the count. */
  total?: number
  countLabel?: (count: number) => string
}

export function avatarGroupCount(length: number, options: AvatarGroupOptions = {}) {
  const max = options.max === undefined || !Number.isFinite(options.max) ? length : Math.max(0, Math.floor(options.max))
  const remaining = options.total !== undefined && Number.isFinite(options.total) ? Math.max(0, Math.floor(options.total)) : Math.max(0, length - max)
  return { visible: Math.min(length, max), remaining }
}

/** Hide overflow without unmounting children or changing their own hidden state. */
export class AvatarGroupController {
  private options: AvatarGroupOptions = {}
  private previous = new Set<HTMLElement>()
  constructor(readonly root: HTMLElement, readonly count: HTMLElement) {}
  connect(signal: AbortSignal) {
    const observer = new MutationObserver(() => this.update(this.options))
    observer.observe(this.root, { childList: true })
    signal.addEventListener('abort', () => {
      observer.disconnect()
      for (const child of this.previous) child.removeAttribute('data-avatar-overflow')
      this.previous.clear()
    }, { once: true })
  }
  update(options: AvatarGroupOptions) {
    this.options = options
    const children = [...this.root.children].filter((child): child is HTMLElement => child instanceof HTMLElement && child !== this.count && child.matches('um-avatar, .avatar'))
    const current = new Set(children)
    for (const child of this.previous) if (!current.has(child)) child.removeAttribute('data-avatar-overflow')
    this.previous = current
    const { visible, remaining } = avatarGroupCount(children.length, options)
    children.forEach((child, index) => child.toggleAttribute('data-avatar-overflow', index >= visible))
    this.count.hidden = remaining === 0
    const text = `+${remaining}`
    if (this.count.textContent !== text) this.count.textContent = text
    this.count.setAttribute('aria-label', options.countLabel?.(remaining) ?? `${remaining} more ${remaining === 1 ? 'user' : 'users'}`)
  }
}
