import '@umstack/core/css/spinner'

export class UmSpinner extends HTMLElement {
  static observedAttributes = ['variant', 'color', 'size', 'label', 'disable-animation']

  private _el: HTMLDivElement | null = null

  connectedCallback() {
    this._buildDom()
  }

  attributeChangedCallback() {
    if (!this.isConnected || !this._el) return
    this._buildDom()
  }

  private _buildDom() {
    const el = document.createElement('div')
    el.className = 'spinner'

    const variant = this.getAttribute('variant')
    if (variant && variant !== 'default') {
      el.dataset.variant = variant
    }

    const color = this.getAttribute('color')
    if (color) {
      el.dataset.color = color
    }

    const size = this.getAttribute('size')
    if (size) {
      el.dataset.size = size
    }

    if (this.hasAttribute('disable-animation')) {
      el.dataset.disableAnimation = ''
    }

    el.setAttribute('role', 'status')
    const label = this.getAttribute('label')
    el.setAttribute('aria-label', label || 'Loading')

    if (variant === 'wave' || variant === 'dots') {
      const childClass = variant === 'wave' ? 'spinner-wave-bar' : 'spinner-dot'
      for (let i = 0; i < 3; i++) {
        const span = document.createElement('span')
        span.className = childClass
        el.appendChild(span)
      }
    }

    if (label) {
      const labelEl = document.createElement('span')
      labelEl.className = 'spinner-label'
      labelEl.textContent = label
      el.appendChild(labelEl)
    }

    this._el = el
    this.replaceChildren(el)
  }
}
