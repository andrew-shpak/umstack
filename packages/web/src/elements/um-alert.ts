import '@umstack/core/css/alert'
import { createXIcon } from '../icons.js'

export class UmAlert extends HTMLElement {
  static observedAttributes = [
    'variant', 'color', 'radius', 'title', 'dismissible',
  ]

  private _el: HTMLElement | null = null
  private _closeBtn: HTMLButtonElement | null = null
  private _titleEl: HTMLElement | null = null
  private _descEl: HTMLElement | null = null
  private _iconSlot: HTMLElement | null = null

  connectedCallback() {
    this._buildDom()
  }

  attributeChangedCallback() {
    if (!this.isConnected || !this._el) return
    this._patch()
  }

  private _buildDom() {
    const el = document.createElement('div')
    el.className = 'alert'
    el.setAttribute('role', 'alert')

    // Icon slot
    const iconSlot = document.createElement('span')
    iconSlot.className = 'alert-icon'
    this._iconSlot = iconSlot

    // Body
    const body = document.createElement('div')
    body.className = 'alert-body'

    const titleEl = document.createElement('div')
    titleEl.className = 'alert-title'
    this._titleEl = titleEl

    const descEl = document.createElement('div')
    descEl.className = 'alert-description'
    // Move existing children as description content
    const childNodes = Array.from(this.childNodes).filter(
      (n) => !(n instanceof HTMLElement && n.classList.contains('alert'))
    )
    for (const child of childNodes) {
      descEl.appendChild(child)
    }
    this._descEl = descEl

    body.appendChild(titleEl)
    body.appendChild(descEl)

    el.appendChild(iconSlot)
    el.appendChild(body)

    // Close button
    const closeBtn = document.createElement('button')
    closeBtn.type = 'button'
    closeBtn.className = 'alert-close'
    closeBtn.setAttribute('aria-label', 'Dismiss')
    closeBtn.appendChild(createXIcon())

    closeBtn.addEventListener('click', () => {
      el.dataset.dismissing = 'true'
      el.addEventListener('animationend', () => {
        el.dataset.dismissed = 'true'
        delete el.dataset.dismissing
        this.dispatchEvent(new CustomEvent('um-dismiss', {
          bubbles: true,
          composed: true,
        }))
      }, { once: true })
    })

    this._closeBtn = closeBtn
    this._el = el
    this.replaceChildren(el)
    this._patch()
  }

  private _patch() {
    const el = this._el!
    const closeBtn = this._closeBtn!

    const variant = this.getAttribute('variant')
    const color = this.getAttribute('color')
    const radius = this.getAttribute('radius')
    const title = this.getAttribute('title')
    const isDismissible = this.hasAttribute('dismissible')

    if (variant) { el.dataset.variant = variant } else { delete el.dataset.variant }
    if (color) { el.dataset.color = color } else { delete el.dataset.color }
    if (radius) { el.dataset.radius = radius } else { delete el.dataset.radius }
    if (isDismissible) { el.dataset.dismissible = 'true' } else { delete el.dataset.dismissible }

    // Title
    if (this._titleEl) {
      if (title) {
        this._titleEl.textContent = title
        this._titleEl.style.display = ''
      } else {
        this._titleEl.textContent = ''
        this._titleEl.style.display = 'none'
      }
    }

    // Close button
    if (isDismissible) {
      if (!closeBtn.parentElement) {
        el.appendChild(closeBtn)
      }
    } else {
      if (closeBtn.parentElement) {
        closeBtn.remove()
      }
    }
  }
}
