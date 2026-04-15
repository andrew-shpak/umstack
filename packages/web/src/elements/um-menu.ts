import '@umstack/core/css/menu'

export class UmMenu extends HTMLElement {
  connectedCallback() {
    this._render()
    this._setupKeyboard()
  }

  private _render() {
    const wrapper = document.createElement('div')
    wrapper.className = 'menu'
    wrapper.setAttribute('role', 'menu')

    const children = Array.from(this.childNodes).filter(
      (n) => !(n instanceof HTMLElement && n.classList.contains('menu'))
    )
    for (const child of children) {
      wrapper.appendChild(child)
    }

    this.replaceChildren(wrapper)
  }

  private _setupKeyboard() {
    this.addEventListener('keydown', (event: KeyboardEvent) => {
      const item = (event.target as HTMLElement).closest('.menu-item[role="menuitem"]') as HTMLElement | null
      if (!item) return
      const items = Array.from(this.querySelectorAll<HTMLElement>('.menu-item[role="menuitem"]:not([data-disabled="true"])'))
      if (!items.length) return
      const index = items.indexOf(item)
      if (index < 0) return

      let nextIndex: number | undefined
      if (event.key === 'ArrowDown') nextIndex = (index + 1) % items.length
      if (event.key === 'ArrowUp') nextIndex = (index - 1 + items.length) % items.length
      if (event.key === 'Home') nextIndex = 0
      if (event.key === 'End') nextIndex = items.length - 1

      if (nextIndex === undefined) return
      event.preventDefault()
      const nextItem = items[nextIndex]
      nextItem.focus()
    })
  }
}

export class UmMenuItem extends HTMLElement {
  static observedAttributes = ['active', 'selected', 'disabled', 'danger']

  connectedCallback() {
    this._render()
  }

  attributeChangedCallback() {
    if (!this.isConnected) return
    this._patch()
  }

  private _render() {
    const el = document.createElement('div')
    el.className = 'menu-item'
    el.setAttribute('role', 'menuitem')

    const childNodes = Array.from(this.childNodes).filter(
      (n) => !(n instanceof HTMLElement && n.classList.contains('menu-item'))
    )
    for (const child of childNodes) {
      el.appendChild(child)
    }

    this.replaceChildren(el)
    this._patch()
  }

  private _patch() {
    const el = this.querySelector('.menu-item') as HTMLElement
    if (!el) return

    const active = this.hasAttribute('active')
    const selected = this.hasAttribute('selected')
    const disabled = this.hasAttribute('disabled')
    const danger = this.hasAttribute('danger')

    if (active) el.dataset.active = 'true'; else delete el.dataset.active
    if (selected) el.dataset.selected = 'true'; else delete el.dataset.selected
    if (disabled) { el.dataset.disabled = 'true'; el.tabIndex = -1 } else { delete el.dataset.disabled; el.tabIndex = 0 }
    if (danger) el.dataset.danger = 'true'; else delete el.dataset.danger
  }
}

export class UmMenuSection extends HTMLElement {
  static observedAttributes = ['title']

  connectedCallback() {
    this._render()
  }

  attributeChangedCallback() {
    if (!this.isConnected) return
    this._render()
  }

  private _render() {
    const el = document.createElement('div')
    el.className = 'menu-section'
    el.setAttribute('role', 'group')

    const title = this.getAttribute('title')
    if (title) {
      const titleEl = document.createElement('div')
      titleEl.className = 'menu-section-title'
      titleEl.textContent = title
      el.appendChild(titleEl)
    }

    const children = Array.from(this.childNodes).filter(
      (n) => !(n instanceof HTMLElement && (n.classList.contains('menu-section') || n.classList.contains('menu-section-title')))
    )
    for (const child of children) {
      el.appendChild(child)
    }

    this.replaceChildren(el)
  }
}

export class UmMenuDivider extends HTMLElement {
  connectedCallback() {
    const el = document.createElement('div')
    el.className = 'menu-divider'
    el.setAttribute('role', 'separator')
    this.replaceChildren(el)
  }
}
