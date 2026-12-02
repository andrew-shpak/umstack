import '@umstack/core/css/chip'
import { createXIcon } from '../icons.js'

export class UmChip extends HTMLElement {
  static observedAttributes = [
    'variant', 'color', 'size', 'radius', 'disabled', 'closeable',
  ]

  private _el: HTMLElement | null = null
  private _contentEl: HTMLElement | null = null
  private _closeBtn: HTMLButtonElement | null = null
  private _dotEl: HTMLElement | null = null

  connectedCallback() {
    this._buildDom()
  }

  attributeChangedCallback() {
    if (!this.isConnected || !this._el) return
    this._patch()
  }

  private _buildDom() {
    const el = document.createElement('span')
    el.className = 'chip'

    // Dot element (for dot variant)
    const dotEl = document.createElement('span')
    dotEl.className = 'chip-dot'
    this._dotEl = dotEl

    // Content
    const contentEl = document.createElement('span')
    contentEl.className = 'chip-content'
    const childNodes = Array.from(this.childNodes).filter(
      (n) => !(n instanceof HTMLElement && n.classList.contains('chip'))
    )
    for (const child of childNodes) {
      contentEl.appendChild(child)
    }
    this._contentEl = contentEl

    el.appendChild(contentEl)

    // Close button
    const closeBtn = document.createElement('button')
    closeBtn.type = 'button'
    closeBtn.className = 'chip-close'
    closeBtn.setAttribute('aria-label', 'Close')
    closeBtn.appendChild(createXIcon())

    closeBtn.addEventListener('click', () => {
      this.dispatchEvent(new CustomEvent('um-close', {
        bubbles: true,
        composed: true,
      }))
    })

    this._closeBtn = closeBtn
    this._el = el
    this.replaceChildren(el)
    this._patch()
  }

  private _patch() {
    const el = this._el!
    const closeBtn = this._closeBtn!
    const dotEl = this._dotEl!

    const variant = this.getAttribute('variant')
    const color = this.getAttribute('color')
    const size = this.getAttribute('size')
    const radius = this.getAttribute('radius')
    const isDisabled = this.hasAttribute('disabled')
    const isCloseable = this.hasAttribute('closeable')

    if (variant) { el.dataset.variant = variant } else { delete el.dataset.variant }
    if (color) { el.dataset.color = color } else { delete el.dataset.color }
    if (size) { el.dataset.size = size } else { delete el.dataset.size }
    if (radius) { el.dataset.radius = radius } else { delete el.dataset.radius }
    if (isDisabled) { el.dataset.disabled = 'true' } else { delete el.dataset.disabled }
    if (isCloseable) { el.dataset.closeable = '' } else { delete el.dataset.closeable }
    // CSS only blocks pointer input; disabling the button also blocks keyboard activation.
    closeBtn.disabled = isDisabled

    // Check if one-char content
    const text = this._contentEl?.textContent?.trim() ?? ''
    if (text.length === 1) {
      el.dataset.oneChar = ''
    } else {
      delete el.dataset.oneChar
    }

    // Dot variant
    if (variant === 'dot') {
      if (!dotEl.parentElement) {
        el.insertBefore(dotEl, el.firstChild)
      }
    } else {
      dotEl.remove()
    }

    // Close button
    if (isCloseable) {
      if (!closeBtn.parentElement) {
        el.appendChild(closeBtn)
      }
    } else {
      closeBtn.remove()
    }
  }
}
