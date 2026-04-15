import '@umstack/core/css/card'

export class UmCard extends HTMLElement {
  static observedAttributes = [
    'radius', 'shadow', 'full-width', 'hoverable', 'pressable',
    'blurred', 'disabled', 'disable-animation', 'footer-blurred',
  ]

  private _el: HTMLElement | null = null

  connectedCallback() {
    this._buildDom()
  }

  attributeChangedCallback() {
    if (!this.isConnected || !this._el) return
    this._patch()
  }

  private _buildDom() {
    const el = document.createElement('div')
    el.className = 'card'

    const childNodes = Array.from(this.childNodes).filter(
      (n) => !(n instanceof HTMLElement && n.classList.contains('card'))
    )
    const oldEl = this._el
    if (oldEl) {
      for (const child of Array.from(oldEl.childNodes)) {
        el.appendChild(child)
      }
    } else {
      for (const child of childNodes) {
        el.appendChild(child)
      }
    }

    this._el = el
    this.replaceChildren(el)
    this._patch()
  }

  private _patch() {
    const el = this._el!

    const radius = this.getAttribute('radius')
    if (radius) { el.dataset.radius = radius } else { delete el.dataset.radius }

    const shadow = this.getAttribute('shadow')
    if (shadow) { el.dataset.shadow = shadow } else { delete el.dataset.shadow }

    if (this.hasAttribute('full-width')) { el.dataset.fullWidth = '' } else { delete el.dataset.fullWidth }
    if (this.hasAttribute('hoverable')) { el.dataset.hoverable = '' } else { delete el.dataset.hoverable }
    if (this.hasAttribute('pressable')) { el.dataset.pressable = '' } else { delete el.dataset.pressable }
    if (this.hasAttribute('blurred')) { el.dataset.blurred = '' } else { delete el.dataset.blurred }
    if (this.hasAttribute('footer-blurred')) { el.dataset.footerBlurred = '' } else { delete el.dataset.footerBlurred }
    if (this.hasAttribute('disable-animation')) { el.dataset.disableAnimation = '' } else { delete el.dataset.disableAnimation }
    if (this.hasAttribute('disabled')) { el.dataset.disabled = 'true' } else { delete el.dataset.disabled }
  }
}

export class UmCardHeader extends HTMLElement {
  connectedCallback() {
    const el = document.createElement('header')
    el.className = 'card-header'
    for (const child of Array.from(this.childNodes)) {
      el.appendChild(child)
    }
    this.replaceChildren(el)
  }
}

export class UmCardBody extends HTMLElement {
  connectedCallback() {
    const el = document.createElement('div')
    el.className = 'card-body'
    for (const child of Array.from(this.childNodes)) {
      el.appendChild(child)
    }
    this.replaceChildren(el)
  }
}

export class UmCardFooter extends HTMLElement {
  connectedCallback() {
    const el = document.createElement('footer')
    el.className = 'card-footer'
    for (const child of Array.from(this.childNodes)) {
      el.appendChild(child)
    }
    this.replaceChildren(el)
  }
}
