import { AvatarImageController, avatarInitials } from '@umstack/core'
import type { AvatarImageOptions } from '@umstack/core'

export interface AvatarViewOptions extends AvatarImageOptions {
  name?: string
  alt?: string
  color?: string
  size?: string
  radius?: string
  bordered?: boolean
  disabled?: boolean
  focusable?: boolean
  decorative?: boolean
  disableAnimation?: boolean
  fallback?: Node | string
  icon?: Node
}

/** DOM view used by both Avatar and User, including standalone entry-point imports. */
export class AvatarView {
  readonly root = document.createElement('span')
  readonly image = document.createElement('img')
  readonly fallback = document.createElement('span')
  private controller = new AvatarImageController(this.image)
  private options: AvatarViewOptions = {}
  private defaultIcon = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
  constructor() {
    this.root.className = 'avatar'
    this.image.className = 'avatar-img'
    this.image.alt = ''
    this.image.hidden = true
    this.image.setAttribute('aria-hidden', 'true')
    this.fallback.setAttribute('aria-hidden', 'true')
    this.defaultIcon.setAttribute('viewBox', '0 0 24 24')
    this.defaultIcon.setAttribute('fill', 'currentColor')
    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path')
    path.setAttribute('d', 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-8 8a8 6 0 0 1 16 0Z')
    this.defaultIcon.append(path)
    this.root.append(this.image, this.fallback)
  }
  connect(signal: AbortSignal) { this.controller.connect(signal) }
  update(options: AvatarViewOptions) {
    this.options = options
    for (const name of ['color', 'size', 'radius'] as const) {
      if (options[name]) this.root.setAttribute(`data-${name}`, options[name]!)
      else this.root.removeAttribute(`data-${name}`)
    }
    this.root.toggleAttribute('data-bordered', !!options.bordered)
    this.root.toggleAttribute('data-disable-animation', !!options.disableAnimation)
    if (options.disabled) this.root.dataset.disabled = 'true'
    else delete this.root.dataset.disabled
    if (options.focusable && !options.disabled && !options.decorative && options.alt !== '') this.root.tabIndex = 0
    else this.root.removeAttribute('tabindex')
    if (options.decorative || options.alt === '') {
      this.root.setAttribute('aria-hidden', 'true')
      this.root.removeAttribute('role')
      this.root.removeAttribute('aria-label')
    } else {
      this.root.removeAttribute('aria-hidden')
      this.root.setAttribute('role', 'img')
      this.root.setAttribute('aria-label', options.alt ?? (options.name?.trim() || 'Avatar'))
    }
    this.controller.update({ ...options, onStatusChange: () => this.paintFallback() })
    this.paintFallback()
  }
  private paintFallback() {
    const options = this.options
    this.root.dataset.imageState = this.controller.status
    const initials = avatarInitials(options.name ?? '')
    const content = options.fallback ?? (initials || options.icon || this.defaultIcon)
    this.fallback.className = options.fallback != null ? 'avatar-fallback' : initials ? 'avatar-name' : 'avatar-icon'
    if (typeof content === 'string') {
      if (this.fallback.textContent !== content) this.fallback.textContent = content
    } else if (this.fallback.firstChild !== content || this.fallback.childNodes.length !== 1) this.fallback.replaceChildren(content)
    this.fallback.hidden = this.controller.status === 'loaded'
  }
}
