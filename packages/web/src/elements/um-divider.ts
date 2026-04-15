import '@umstack/core/css/divider'

export class UmDivider extends HTMLElement {
  static observedAttributes = ['orientation', 'color']

  private _el: HTMLHRElement | null = null

  connectedCallback() {
    this._buildDom()
  }

  attributeChangedCallback() {
    if (!this.isConnected || !this._el) return
    this._patch()
  }

  private _buildDom() {
    const el = document.createElement('hr')
    el.className = 'divider'
    this._el = el
    this.replaceChildren(el)
    this._patch()
  }

  private _patch() {
    const el = this._el!
    const orientation = this.getAttribute('orientation')

    if (orientation) {
      el.dataset.orientation = orientation
    } else {
      delete el.dataset.orientation
    }

    const color = this.getAttribute('color')
    if (color) {
      el.dataset.color = color
    } else {
      delete el.dataset.color
    }

    el.setAttribute('role', 'separator')
    el.setAttribute('aria-orientation', orientation || 'horizontal')
  }
}
