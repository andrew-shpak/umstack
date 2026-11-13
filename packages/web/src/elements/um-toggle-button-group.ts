import { accessibilityAttributes } from '@umstack/core'
import '@umstack/core/css/toggle-button'

export class UmToggleButtonGroup extends HTMLElement {
  static observedAttributes = [...accessibilityAttributes, 'orientation', 'disabled']

  connectedCallback() {
    this.className = 'toggle-btn-group'
    this.setAttribute('role', 'group')
    this._syncAttributes()
  }

  attributeChangedCallback() {
    if (this.isConnected) {
      this._syncAttributes()
    }
  }

  private _syncAttributes() {
    const orientation = this.getAttribute('orientation') || 'horizontal'
    this.dataset.orientation = orientation

    if (this.hasAttribute('disabled')) {
      this.dataset.disabled = 'true'
    } else {
      delete this.dataset.disabled
    }
  }
}
