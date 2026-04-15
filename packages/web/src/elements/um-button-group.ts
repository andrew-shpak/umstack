import '@umstack/core/css/button'

export class UmButtonGroup extends HTMLElement {
  static observedAttributes = ['variant', 'color', 'size', 'full-width']

  connectedCallback() {
    this.className = 'btn-group'
    this.setAttribute('role', 'group')
    this._syncAttributes()
  }

  attributeChangedCallback() {
    if (this.isConnected) {
      this._syncAttributes()
    }
  }

  private _syncAttributes() {
    const variant = this.getAttribute('variant')
    const color = this.getAttribute('color')
    const size = this.getAttribute('size')

    if (variant) this.dataset.variant = variant
    else delete this.dataset.variant

    if (color) this.dataset.color = color
    else delete this.dataset.color

    if (size) this.dataset.size = size
    else delete this.dataset.size

    if (this.hasAttribute('full-width')) this.dataset.fullWidth = ''
    else delete this.dataset.fullWidth
  }
}
