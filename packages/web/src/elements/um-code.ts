import '@umstack/core/css/code'

export class UmCode extends HTMLElement {
  static observedAttributes = ['color', 'size', 'radius']

  private _el: HTMLElement | null = null

  connectedCallback() {
    this._buildDom()
  }

  attributeChangedCallback() {
    if (!this.isConnected || !this._el) return
    this._patch()
  }

  private _buildDom() {
    const el = document.createElement('code')
    el.className = 'code'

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

    const color = this.getAttribute('color')
    if (color) {
      el.dataset.color = color
    } else {
      delete el.dataset.color
    }

    const size = this.getAttribute('size')
    if (size) {
      el.dataset.size = size
    } else {
      delete el.dataset.size
    }

    const radius = this.getAttribute('radius')
    if (radius) {
      el.dataset.radius = radius
    } else {
      delete el.dataset.radius
    }
  }
}
