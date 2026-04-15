import '@umstack/core/css/navbar'

export class UmNavbar extends HTMLElement {
  static observedAttributes = ['position', 'bordered', 'blurred', 'max-width']

  private _el: HTMLElement | null = null

  connectedCallback() {
    this._buildDom()
  }

  attributeChangedCallback() {
    if (!this.isConnected || !this._el) return
    this._patch()
  }

  private _buildDom() {
    const el = document.createElement('header')
    el.className = 'navbar'

    const container = document.createElement('div')
    container.className = 'navbar-container'

    const childNodes = Array.from(this.childNodes).filter(
      (n) => !(n instanceof HTMLElement && n.classList.contains('navbar')),
    )
    for (const child of childNodes) {
      container.appendChild(child)
    }

    el.appendChild(container)
    this._el = el
    this.replaceChildren(el)
    this._patch()
  }

  private _patch() {
    const el = this._el!
    const position = this.getAttribute('position')
    const maxWidth = this.getAttribute('max-width')

    if (position) { el.dataset.position = position } else { delete el.dataset.position }
    if (this.hasAttribute('bordered')) { el.dataset.bordered = '' } else { delete el.dataset.bordered }
    if (this.hasAttribute('blurred')) { el.dataset.blurred = '' } else { delete el.dataset.blurred }
    if (maxWidth) { el.dataset.maxWidth = maxWidth } else { delete el.dataset.maxWidth }
  }
}

export class UmNavbarBrand extends HTMLElement {
  connectedCallback() {
    const el = document.createElement('div')
    el.className = 'navbar-brand'

    for (const child of Array.from(this.childNodes)) {
      el.appendChild(child)
    }

    this.replaceChildren(el)
  }
}

export class UmNavbarContent extends HTMLElement {
  static observedAttributes = ['justify']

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
    el.className = 'navbar-content'

    for (const child of Array.from(this.childNodes)) {
      el.appendChild(child)
    }

    this._el = el
    this.replaceChildren(el)
    this._patch()
  }

  private _patch() {
    const el = this._el!
    const justify = this.getAttribute('justify')
    if (justify) { el.dataset.justify = justify } else { delete el.dataset.justify }
  }
}

export class UmNavbarItem extends HTMLElement {
  static observedAttributes = ['active']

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
    el.className = 'navbar-item'

    for (const child of Array.from(this.childNodes)) {
      el.appendChild(child)
    }

    this._el = el
    this.replaceChildren(el)
    this._patch()
  }

  private _patch() {
    const el = this._el!
    if (this.hasAttribute('active')) { el.dataset.active = 'true' } else { delete el.dataset.active }
  }
}

export class UmNavbarMenuToggle extends HTMLElement {
  static observedAttributes = ['is-open']

  private _btn: HTMLButtonElement | null = null

  connectedCallback() {
    this._buildDom()
  }

  attributeChangedCallback() {
    if (!this.isConnected || !this._btn) return
    this._patch()
  }

  private _buildDom() {
    const btn = document.createElement('button')
    btn.className = 'navbar-toggle'
    btn.type = 'button'
    btn.setAttribute('aria-label', 'Toggle navigation')

    const hasChildren = Array.from(this.childNodes).some(
      (n) => !(n instanceof HTMLElement && n.tagName === 'BUTTON'),
    )
    if (hasChildren) {
      for (const child of Array.from(this.childNodes)) {
        btn.appendChild(child)
      }
    } else {
      const icon = document.createElement('span')
      icon.className = 'navbar-toggle-icon'
      icon.textContent = '\u2630'
      btn.appendChild(icon)
    }

    btn.addEventListener('click', () => {
      const isOpen = this.hasAttribute('is-open')
      if (isOpen) {
        this.removeAttribute('is-open')
      } else {
        this.setAttribute('is-open', '')
      }
      this.dispatchEvent(new CustomEvent('toggle', { detail: { isOpen: !isOpen }, bubbles: true }))
    })

    this._btn = btn
    this.replaceChildren(btn)
    this._patch()
  }

  private _patch() {
    const btn = this._btn!
    const isOpen = this.hasAttribute('is-open')
    btn.setAttribute('aria-expanded', String(isOpen))
  }
}

export class UmNavbarMenu extends HTMLElement {
  static observedAttributes = ['is-open']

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
    el.className = 'navbar-menu'
    el.setAttribute('role', 'menu')

    for (const child of Array.from(this.childNodes)) {
      el.appendChild(child)
    }

    this._el = el
    this.replaceChildren(el)
    this._patch()
  }

  private _patch() {
    const el = this._el!
    if (this.hasAttribute('is-open')) { el.dataset.open = 'true' } else { delete el.dataset.open }
  }
}
