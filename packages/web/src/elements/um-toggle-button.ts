import { accessibilityAttributes, syncAriaAttributes } from '@umstack/core'
import '@umstack/core/css/toggle-button'

export class UmToggleButton extends HTMLElement {
  static observedAttributes = [...accessibilityAttributes,
    'variant', 'color', 'size', 'selected', 'icon-only',
    'disabled', 'disable-animation',
  ]

  private _btn: HTMLButtonElement | null = null

  connectedCallback() {
    this._buildDom()
    syncAriaAttributes(this, this.querySelector('button'))
  }

  attributeChangedCallback() {
    if (!this.isConnected || !this._btn) return
    this._patch()
    syncAriaAttributes(this, this.querySelector('button'))
  }

  private _buildDom() {
    const btn = document.createElement('button')
    btn.type = 'button'
    btn.className = 'toggle-btn'

    // Move children into button
    const children = Array.from(this.childNodes).filter(
      (n) => !(n instanceof HTMLElement && n.tagName === 'BUTTON' && n.classList.contains('toggle-btn'))
    )
    for (const child of children) {
      btn.appendChild(child)
    }

    this._btn = btn
    this.replaceChildren(btn)
    this._patch()
  }

  private _patch() {
    const btn = this._btn!

    const variant = this.getAttribute('variant') || 'default'
    const color = this.getAttribute('color') || 'default'
    const size = this.getAttribute('size') || 'md'
    const isSelected = this.hasAttribute('selected')
    const isDisabled = this.hasAttribute('disabled')
    const iconOnly = this.hasAttribute('icon-only')
    const disableAnimation = this.hasAttribute('disable-animation')

    btn.dataset.variant = variant
    btn.dataset.color = color
    btn.dataset.size = size

    if (isSelected) { btn.dataset.selected = 'true' } else { delete btn.dataset.selected }
    if (isDisabled) { btn.dataset.disabled = 'true' } else { delete btn.dataset.disabled }
    if (iconOnly) { btn.dataset.iconOnly = '' } else { delete btn.dataset.iconOnly }
    if (disableAnimation) { btn.dataset.disableAnimation = '' } else { delete btn.dataset.disableAnimation }

    btn.setAttribute('aria-pressed', isSelected ? 'true' : 'false')
    btn.disabled = isDisabled
  }
}
