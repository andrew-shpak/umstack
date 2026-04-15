import '@umstack/core/css/skeleton'

export class UmSkeleton extends HTMLElement {
  static observedAttributes = ['loaded', 'radius', 'disable-animation']

  private _el: HTMLDivElement | null = null

  connectedCallback() {
    this._buildDom()
  }

  attributeChangedCallback() {
    if (!this.isConnected || !this._el) return
    this._patch()
  }

  private _buildDom() {
    const el = document.createElement('div')
    el.className = 'skeleton'

    // Move children into the inner element
    const oldEl = this._el
    if (oldEl) {
      for (const child of Array.from(oldEl.childNodes)) {
        el.appendChild(child)
      }
    } else {
      for (const child of Array.from(this.childNodes)) {
        el.appendChild(child)
      }
    }

    this._el = el
    this.replaceChildren(el)
    this._patch()
  }

  private _patch() {
    const el = this._el!

    if (this.hasAttribute('loaded')) {
      el.dataset.loaded = 'true'
    } else {
      delete el.dataset.loaded
    }

    const radius = this.getAttribute('radius')
    if (radius) {
      el.dataset.radius = radius
    } else {
      delete el.dataset.radius
    }

    if (this.hasAttribute('disable-animation')) {
      el.dataset.disableAnimation = ''
    } else {
      delete el.dataset.disableAnimation
    }
  }
}
