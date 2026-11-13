import { accessibilityAttributes } from '@umstack/core'
import '@umstack/core/css/button'

export class UmButtonGroup extends HTMLElement {
  static observedAttributes = [...accessibilityAttributes, 'variant', 'color', 'size', 'radius', 'full-width', 'disabled']

  connectedCallback() {
    this.classList.add('btn-group')
    this.setAttribute('role', 'group')
    this._syncAttributes()
  }

  attributeChangedCallback() {
    if (!this.isConnected) return
    this._syncAttributes()
    // Grouped buttons inherit appearance and disabled state, like the reference ButtonGroup context.
    for (const button of this.querySelectorAll('um-button')) {
      const refresh = (button as HTMLElement & { refresh?: () => void }).refresh
      if (typeof refresh === 'function' && button.closest('um-button-group') === this) refresh.call(button)
    }
  }

  private _syncAttributes() {
    for (const name of ['variant', 'color', 'size'] as const) {
      const value = this.getAttribute(name)
      if (value) this.dataset[name] = value
      else delete this.dataset[name]
    }
    if (this.hasAttribute('full-width')) this.dataset.fullWidth = ''
    else delete this.dataset.fullWidth
    if (this.hasAttribute('disabled')) this.setAttribute('aria-disabled', 'true')
    else this.removeAttribute('aria-disabled')
  }
}
