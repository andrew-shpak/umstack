import '@umstack/core/css/spacer'
import { cssLength } from '@umstack/core'

export class UmSpacer extends HTMLElement {
  static observedAttributes = ['x', 'y', 'inline']

  private _el: HTMLDivElement | null = null

  connectedCallback() {
    if (!this._el) this._buildDom()
    else this._patch()
  }

  attributeChangedCallback() {
    if (!this.isConnected || !this._el) return
    this._patch()
  }

  private _buildDom() {
    const el = document.createElement('div')
    el.className = 'spacer'
    this._el = el
    this.replaceChildren(el)
    this._patch()
  }

  private _patch() {
    const el = this._el!

    const x = this.getAttribute('x')
    if (x) {
      el.style.setProperty('--spacer-x', cssLength(x)!)
    } else {
      el.style.removeProperty('--spacer-x')
    }

    const y = this.getAttribute('y')
    if (y) {
      el.style.setProperty('--spacer-y', cssLength(y)!)
    } else {
      el.style.removeProperty('--spacer-y')
    }

    if (this.hasAttribute('inline')) {
      el.dataset.inline = ''
    } else {
      delete el.dataset.inline
    }

    el.setAttribute('aria-hidden', 'true')
  }
}
