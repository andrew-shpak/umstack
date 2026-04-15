import '@umstack/core/css/badge'

export class UmBadge extends HTMLElement {
  static observedAttributes = [
    'content', 'variant', 'color', 'size', 'placement', 'shape',
    'invisible', 'dot', 'show-outline', 'disable-animation',
  ]

  private _wrapper: HTMLElement | null = null
  private _badgeEl: HTMLElement | null = null

  connectedCallback() {
    this._buildDom()
  }

  attributeChangedCallback() {
    if (!this.isConnected || !this._wrapper) return
    this._patch()
  }

  private _buildDom() {
    const wrapper = document.createElement('div')
    wrapper.className = 'badge-wrapper'

    const childNodes = Array.from(this.childNodes).filter(
      (n) => !(n instanceof HTMLElement && n.classList.contains('badge-wrapper'))
    )
    const oldWrapper = this._wrapper
    if (oldWrapper) {
      // Move non-badge children
      for (const child of Array.from(oldWrapper.childNodes)) {
        if (child !== this._badgeEl) {
          wrapper.appendChild(child)
        }
      }
    } else {
      for (const child of childNodes) {
        wrapper.appendChild(child)
      }
    }

    const badgeEl = document.createElement('span')
    badgeEl.className = 'badge'
    this._badgeEl = badgeEl

    wrapper.appendChild(badgeEl)
    this._wrapper = wrapper
    this.replaceChildren(wrapper)
    this._patch()
  }

  private _patch() {
    const badge = this._badgeEl!

    const content = this.getAttribute('content')
    const variant = this.getAttribute('variant')
    const color = this.getAttribute('color')
    const size = this.getAttribute('size')
    const placement = this.getAttribute('placement')
    const shape = this.getAttribute('shape')
    const isInvisible = this.hasAttribute('invisible')
    const isDot = this.hasAttribute('dot')
    const showOutline = this.getAttribute('show-outline')
    const disableAnimation = this.hasAttribute('disable-animation')

    if (variant) { badge.dataset.variant = variant } else { delete badge.dataset.variant }
    if (color) { badge.dataset.color = color } else { delete badge.dataset.color }
    if (size) { badge.dataset.size = size } else { delete badge.dataset.size }
    if (placement) { badge.dataset.placement = placement } else { delete badge.dataset.placement }
    if (shape) { badge.dataset.shape = shape } else { delete badge.dataset.shape }
    if (isInvisible) { badge.dataset.invisible = 'true' } else { delete badge.dataset.invisible }
    if (showOutline != null) { badge.dataset.showOutline = showOutline } else { delete badge.dataset.showOutline }
    if (disableAnimation) { badge.dataset.disableAnimation = '' } else { delete badge.dataset.disableAnimation }

    if (isDot) {
      badge.dataset.dot = ''
      badge.textContent = ''
    } else {
      delete badge.dataset.dot
      badge.textContent = content || ''
      if (content && content.length === 1) {
        badge.dataset.oneChar = ''
      } else {
        delete badge.dataset.oneChar
      }
    }
  }
}
